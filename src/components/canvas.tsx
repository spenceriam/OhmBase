'use client';

import React, { useRef, useState, useEffect } from 'react';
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
}

const GRID_SIZE = 20;

export default function Canvas({
  components,
  connections,
  selectedComponentId,
  onAddComponent,
  onUpdateComponentPosition,
  onSelectComponent,
}: CanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [viewBox, setViewBox] = useState({ x: 0, y: 0, w: 1000, h: 1000 });
  const [isDraggingComponent, setIsDraggingComponent] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });

  const getSVGPoint = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const transformed = pt.matrixTransform(svg.getScreenCTM()?.inverse());
    return {
      x: Math.round(transformed.x / GRID_SIZE) * GRID_SIZE,
      y: Math.round(transformed.y / GRID_SIZE) * GRID_SIZE,
    };
  };

  const handleDrop = (e: React.DragEvent<SVGSVGElement>) => {
    e.preventDefault();
    const componentData = e.dataTransfer.getData('application/json');
    if (componentData) {
      const { id, category } = JSON.parse(componentData);
      const spec = componentLibrary[category as keyof typeof componentLibrary][id];
      const libraryComponent: LibraryComponent = { id, spec, category };
      const position = getSVGPoint(e.clientX, e.clientY);
      onAddComponent(libraryComponent, position);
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

    const zoomFactor = 1.1;
    const { deltaY } = e;
    const { x, y, w, h } = viewBox;
    
    const mousePoint = getSVGPoint(e.clientX, e.clientY);

    const newW = deltaY < 0 ? w / zoomFactor : w * zoomFactor;
    const newH = deltaY < 0 ? h / zoomFactor : h * zoomFactor;
    
    const newX = mousePoint.x - (mousePoint.x - x) * (newW / w);
    const newY = mousePoint.y - (mousePoint.y - y) * (newH / h);

    setViewBox({ x: newX, y: newY, w: newW, h: newH });
  };
  
  const handleMouseDownOnComponent = (e: React.MouseEvent<SVGElement>, component: CanvasComponent) => {
    if (e.button !== 0) return;
    onSelectComponent(component.instanceId);
    setIsDraggingComponent(component.instanceId);
    const startPos = getSVGPoint(e.clientX, e.clientY);
    setDragOffset({ x: startPos.x - component.x, y: startPos.y - component.y });
    e.stopPropagation();
  };

  const handleMouseDownOnCanvas = (e: React.MouseEvent<SVGSVGElement>) => {
    if (e.button === 1 || e.altKey) { // Middle mouse button or alt key
        setIsPanning(true);
        setPanStart({ x: e.clientX, y: e.clientY });
        e.currentTarget.style.cursor = 'grabbing';
    } else {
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
      const scale = viewBox.w / svgRef.current!.clientWidth;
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

  const getPinPosition = (componentId: string, pinId: string) => {
    const component = components.find(c => c.instanceId === componentId);
    if (!component) return null;
    
    const [category, id] = component.libraryComponentId.split('/');
    const spec = componentLibrary[category as keyof typeof componentLibrary][id];
    if (!spec || !spec.pinPositions[pinId]) return null;

    const pinPos = spec.pinPositions[pinId];
    // TODO: Handle rotation
    return {
      x: component.x + pinPos.x,
      y: component.y + pinPos.y
    };
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedComponentId) {
          onSelectComponent(null);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedComponentId, onSelectComponent]);

  return (
    <div className="flex-1 w-full h-full canvas-grid" onMouseUp={handleMouseUp}>
      <svg
        ref={svgRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onWheel={handleWheel}
        onMouseDown={handleMouseDownOnCanvas}
        onMouseMove={handleMouseMove}
        viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`}
      >
        <g id="connections">
          {connections.map(wire => {
            const startPos = getPinPosition(wire.startComponentId, wire.startPinId);
            const endPos = getPinPosition(wire.endComponentId, wire.endPinId);
            
            if (!startPos || !endPos) return null;

            return (
              <path
                key={wire.id}
                d={`M ${startPos.x} ${startPos.y} L ${endPos.x} ${endPos.y}`}
                stroke={wire.color}
                strokeWidth="2"
                fill="none"
                className="animate-draw"
                style={{ animationDelay: `${Math.random() * 0.5}s`, strokeDasharray: 500, strokeDashoffset: 500 }}
              />
            );
          })}
        </g>
        
        {components.map((component, index) => {
          const [category, id] = component.libraryComponentId.split('/');
          const spec = componentLibrary[category as keyof typeof componentLibrary][id];
          if(!spec) return null;

          const svgString = typeof spec.svg === 'function' ? spec.svg({ color: component.color, value: component.value }) : spec.svg;

          return (
            <g
              key={component.instanceId}
              transform={`translate(${component.x}, ${component.y})`}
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
                  strokeWidth="2"
                  rx="4"
                  strokeDasharray="4 4"
                />
              )}
            </g>
          );
        })}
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
