'use client';

import React, { useRef, useState, useEffect } from 'react';
import type { CanvasComponent, LibraryComponent } from '@/lib/types';
import { cn } from '@/lib/utils';
import { componentLibrary } from '@/lib/component-library';
import { SvgWrapper } from './svg-wrapper';


interface CanvasProps {
  components: CanvasComponent[];
  selectedComponentId: string | null;
  aiSchematic: string | null;
  onAddComponent: (component: LibraryComponent, position: { x: number; y: number }) => void;
  onUpdateComponentPosition: (instanceId: string, position: { x: number; y: number }) => void;
  onSelectComponent: (instanceId: string | null) => void;
}

const GRID_SIZE = 20;

export default function Canvas({
  components,
  selectedComponentId,
  aiSchematic,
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
      const spec = componentLibrary[category][id];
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
        {aiSchematic && (
          <g dangerouslySetInnerHTML={{ __html: aiSchematic }} />
        )}
        
        {components.map((component) => {
          const [category, id] = component.libraryComponentId.split('/');
          const spec = componentLibrary[category as keyof typeof componentLibrary][id];
          if(!spec) return null;

          const svgString = typeof spec.svg === 'function' ? spec.svg({ color: component.color, value: component.value }) : spec.svg;

          return (
            <g
              key={component.instanceId}
              transform={`translate(${component.x}, ${component.y})`}
              onMouseDown={(e) => handleMouseDownOnComponent(e, component)}
              className="cursor-pointer"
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
    </div>
  );
}
