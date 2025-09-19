'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import type { CanvasComponent, LibraryComponent, Wire } from '@/lib/types';
import { cn } from '@/lib/utils';
import { componentLibrary } from '@/lib/component-library';
import { SvgWrapper } from './svg-wrapper';


interface CanvasProps {
  components: CanvasComponent[];
  connections: Wire[];
  selectedComponentId: string | null;
  onAddComponent: (component: LibraryComponent, position: { x: number; y: number }) => void;
  onUpdateComponentPosition: (instanceId: string, position: { x: number; y: number }) => void;
  onSelectComponent: (instanceId: string | null) => void;
  onDeleteComponent: (instanceId: string) => void;
}

const GRID_SIZE = 20;

export default function Canvas({
  components,
  connections,
  selectedComponentId,
  onAddComponent,
  onUpdateComponentPosition,
  onSelectComponent,
  onDeleteComponent,
}: CanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [viewBox, setViewBox] = useState({ x: 0, y: 0, w: 2000, h: 1600 });
  const [zoom, setZoom] = useState(1);
  const [isDraggingComponent, setIsDraggingComponent] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });

  const getSVGPoint = useCallback((clientX: number, clientY: number, gridSnap: boolean = true) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const transformed = pt.matrixTransform(svg.getScreenCTM()?.inverse());
    if (gridSnap) {
        return {
            x: Math.round(transformed.x / GRID_SIZE) * GRID_SIZE,
            y: Math.round(transformed.y / GRID_SIZE) * GRID_SIZE,
        };
    }
    return transformed;
  }, []);

  const handleDrop = (e: React.DragEvent<SVGSVGElement>) => {
    e.preventDefault();
    const componentData = e.dataTransfer.getData('application/json');
    if (componentData) {
      const { id, category } = JSON.parse(componentData);
      const spec = componentLibrary[category as keyof typeof componentLibrary][id];
      if (!spec) return;
      const libraryComponent: LibraryComponent = { id, spec, category };
      const position = getSVGPoint(e.clientX, e.clientY);
      onAddComponent(libraryComponent, {
        x: position.x - Math.round((spec.width / 2) / GRID_SIZE) * GRID_SIZE,
        y: position.y - Math.round((spec.height / 2) / GRID_SIZE) * GRID_SIZE
      });
    }
  };

  const handleDragOver = (e: React.DragEvent<SVGSVGElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const svg = svgRef.current;
    if (!svg) return;

    if (e.ctrlKey || e.metaKey) {
        const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
        const newZoom = Math.max(0.25, Math.min(2, zoom * zoomFactor));
        
        const mousePoint = getSVGPoint(e.clientX, e.clientY, false);

        const newW = viewBox.w / newZoom;
        const newH = viewBox.h / newZoom;
        const newX = mousePoint.x - (mousePoint.x - scaledViewBox.x) * (newZoom / zoom);
        const newY = mousePoint.y - (mousePoint.y - scaledViewBox.y) * (newZoom / zoom);
        
        setViewBox({ x: newX, y: newY, w: newW, h: newH });
        setZoom(newZoom);
    } else {
        // Panning with trackpad
        const scale = (scaledViewBox.w / svg.clientWidth);
        setViewBox(v => ({ ...v, x: v.x + e.deltaX * scale, y: v.y + e.deltaY * scale }));
    }
  };
  
  const handleMouseDownOnComponent = (e: React.MouseEvent<SVGGElement>, component: CanvasComponent) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    onSelectComponent(component.instanceId);
    setIsDraggingComponent(component.instanceId);
    const startPos = getSVGPoint(e.clientX, e.clientY);
    setDragOffset({ x: startPos.x - component.x, y: startPos.y - component.y });
  };

  const handleMouseDownOnCanvas = (e: React.MouseEvent<SVGSVGElement>) => {
    // Middle mouse button or Shift + Left Click for panning
    if (e.button === 1 || (e.button === 0 && e.shiftKey)) {
        setIsPanning(true);
        setPanStart({ x: e.clientX, y: e.clientY });
        e.currentTarget.style.cursor = 'grabbing';
    } else if (e.button === 0) {
        onSelectComponent(null);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (isDraggingComponent) {
      const { x, y } = getSVGPoint(e.clientX, e.clientY);
      onUpdateComponentPosition(isDraggingComponent, { x: x - dragOffset.x, y: y - dragOffset.y });
    }
    if (isPanning) {
      const dx = e.clientX - panStart.x;
      const dy = e.clientY - panStart.y;
      const scale = (scaledViewBox.w / svgRef.current!.clientWidth);
      setViewBox(v => ({ ...v, x: v.x - dx * scale, y: v.y - dy * scale }));
      setPanStart({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseUp = (e: React.MouseEvent<SVGSVGElement>) => {
    setIsDraggingComponent(null);
    if(isPanning) {
        setIsPanning(false);
        e.currentTarget.style.cursor = 'grab';
    }
  };
  
  const getPinPosition = useCallback((componentId: string, pinId: string) => {
    const component = components.find(c => c.instanceId === componentId);
    if (!component) return null;
    
    const [category, id] = component.libraryComponentId.split('/');
    const spec = componentLibrary[category as keyof typeof componentLibrary]?.[id];
    if (!spec || !spec.pinPositions[pinId]) return null;
    
    const pinLocalPos = spec.pinPositions[pinId];

    // Center of rotation
    const cx = component.width / 2;
    const cy = component.height / 2;

    // Point relative to center of rotation
    const px = pinLocalPos.x - cx;
    const py = pinLocalPos.y - cy;
    
    // Rotation angle in radians
    const angle = (component.rotation || 0) * Math.PI / 180;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    
    // Rotated point relative to center
    const newPx = px * cosA - py * sinA;
    const newPy = px * sinA + py * cosA;

    // Translate back and then to component's world position
    return {
      x: component.x + newPx + cx,
      y: component.y + newPy + cy,
    };
  }, [components]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName.toLowerCase() === 'input') return;
        
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedComponentId) {
          onDeleteComponent(selectedComponentId);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedComponentId, onDeleteComponent]);

  const scaledViewBox = {
      x: viewBox.x,
      y: viewBox.y,
      w: viewBox.w / zoom,
      h: viewBox.h / zoom
  }

  return (
    <div className="flex-1 w-full h-full canvas-grid-dark" onMouseUp={handleMouseUp} style={{cursor: isPanning ? 'grabbing' : 'grab'}}>
      <svg
        ref={svgRef}
        className="w-full h-full"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onWheel={handleWheel}
        onMouseDown={handleMouseDownOnCanvas}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseUp}
        viewBox={`${scaledViewBox.x} ${scaledViewBox.y} ${scaledViewBox.w} ${scaledViewBox.h}`}
      >
        <defs>
             <pattern id="grid" width={GRID_SIZE} height={GRID_SIZE} patternUnits="userSpaceOnUse">
                <circle cx="0.5" cy="0.5" r="0.5" fill="rgba(14, 165, 233, 0.05)"/>
            </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />

        <g id="connections">
          {connections.map((wire, i) => {
            const startPos = getPinPosition(wire.startComponentId, wire.startPinId);
            const endPos = getPinPosition(wire.endComponentId, wire.endPinId);
            
            if (!startPos || !endPos) return null;

            const path = `M ${startPos.x} ${startPos.y} L ${endPos.x} ${endPos.y}`;

            return (
              <path
                key={wire.id}
                d={path}
                stroke={wire.color}
                strokeWidth="2"
                fill="none"
                className="animate-draw"
                style={{ 
                    animationDelay: `${i * 0.05}s`, 
                    strokeDasharray: 500, 
                    strokeDashoffset: 500 
                }}
              />
            );
          })}
        </g>
        
        <g id="components">
            {components.map((component, index) => {
              const [category, id] = component.libraryComponentId.split('/');
              const spec = componentLibrary[category as keyof typeof componentLibrary]?.[id];
              if(!spec) return null;

              const svgString = typeof spec.svg === 'function' ? spec.svg({ color: component.color, value: component.value }) : spec.svg;
              
              return (
                <g
                  key={component.instanceId}
                  transform={`translate(${component.x}, ${component.y}) rotate(${component.rotation || 0} ${component.width/2} ${component.height/2})`}
                  onMouseDown={(e) => handleMouseDownOnComponent(e, component)}
                  className="cursor-pointer transition-opacity duration-300"
                  style={{ animation: `fade-in 0.3s ${index * 0.1}s ease-in-out forwards`, opacity: 0 }}
                >
                  <SvgWrapper
                    svgString={svgString}
                    width={component.width}
                    height={component.height}
                  />
                   {selectedComponentId === component.instanceId && (
                    <rect
                      x="-5"
                      y="-5"
                      width={component.width + 10}
                      height={component.height + 10}
                      fill="none"
                      stroke="hsl(var(--accent))"
                      strokeWidth={2 / zoom}
                      rx="4"
                      strokeDasharray="4 4"
                    />
                  )}
                </g>
              );
            })}
        </g>
      </svg>
      <style jsx>{`
        @keyframes fade-in {
          to {
            opacity: 1;
          }
        }
        @keyframes draw {
          to {
            stroke-dashoffset: 0;
          }
        }
        .animate-draw {
          animation: draw 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
}
