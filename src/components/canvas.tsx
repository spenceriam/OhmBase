
'use client';

import React, { useRef, useState, useEffect, useCallback, forwardRef } from 'react';
import type { CanvasComponent, LibraryComponent, Wire } from '@/lib/types';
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
  onWireContextMenu: (e: React.MouseEvent, wireId: string) => void;
}

const GRID_SIZE = 20;

const Canvas = forwardRef<SVGSVGElement, CanvasProps>(({
  components,
  connections,
  selectedComponentId,
  onAddComponent,
  onUpdateComponentPosition,
  onSelectComponent,
  onDeleteComponent,
  onWireContextMenu,
}, ref) => {
  const internalSvgRef = useRef<SVGSVGElement>(null);
  const svgRef = (ref as React.RefObject<SVGSVGElement>) || internalSvgRef;
  const [viewBox, setViewBox] = useState({ x: 0, y: 0, w: 1400, h: 800 });
  const [isDraggingComponent, setIsDraggingComponent] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const lastTouchDistance = useRef(0);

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
  }, [svgRef]);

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
  
    const scaleFactor = 1.1;
    const zoomDirection = e.deltaY > 0 ? scaleFactor : 1 / scaleFactor;
  
    if (e.ctrlKey || e.metaKey) {
      // Zooming
      const mousePoint = getSVGPoint(e.clientX, e.clientY, false);
      setViewBox(prev => {
        const newW = prev.w * zoomDirection;
        const newH = prev.h * zoomDirection;
        const newX = mousePoint.x - (mousePoint.x - prev.x) * zoomDirection;
        const newY = mousePoint.y - (mousePoint.y - prev.y) * zoomDirection;
        return { w: newW, h: newH, x: newX, y: newY };
      });
    } else {
      // Panning
      const scale = viewBox.w / svg.clientWidth;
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
      const scale = (viewBox.w / svgRef.current!.clientWidth);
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
  
  const handleTouchStart = (e: React.TouchEvent<SVGSVGElement>) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      setIsPanning(false);
      lastTouchDistance.current = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
    } else if (e.touches.length === 1) {
      setIsPanning(true);
      setPanStart({ x: e.touches[0].clientX, y: e.touches[0].clientY });
      onSelectComponent(null);
    }
  };

  const handleTouchMove = (e: React.TouchEvent<SVGSVGElement>) => {
    e.preventDefault();
    if (e.touches.length === 2) {
      const newDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const oldDist = lastTouchDistance.current;
      if (oldDist === 0) { // Should not happen but as a safeguard
          lastTouchDistance.current = newDist;
          return;
      }
      const scaleFactor = oldDist / newDist;
      lastTouchDistance.current = newDist;

      const clientX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
      const clientY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      const mousePoint = getSVGPoint(clientX, clientY, false);

      setViewBox(prev => {
        const newW = prev.w * scaleFactor;
        const newH = prev.h * scaleFactor;
        const newX = mousePoint.x - (mousePoint.x - prev.x) * scaleFactor;
        const newY = mousePoint.y - (mousePoint.y - prev.y) * scaleFactor;
        return { w: newW, h: newH, x: newX, y: newY };
      });

    } else if (e.touches.length === 1 && isPanning) {
      const dx = e.touches[0].clientX - panStart.x;
      const dy = e.touches[0].clientY - panStart.y;
      const scale = (viewBox.w / svgRef.current!.clientWidth);
      setViewBox(v => ({ ...v, x: v.x - dx * scale, y: v.y - dy * scale }));
      setPanStart({ x: e.touches[0].clientX, y: e.touches[0].clientY });
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<SVGSVGElement>) => {
    lastTouchDistance.current = 0;
    setIsPanning(false);
  };
  
  const getPinPosition = useCallback((componentId: string, pinId: string) => {
    const component = components.find(c => c.instanceId === componentId);
    if (!component) {
        console.error(`[DEBUG] getPinPosition: Component with ID ${componentId} not found.`);
        return null;
    }
    
    let spec;
    const [category, id] = component.libraryComponentId.split('/');
    if (id && componentLibrary[category as keyof typeof componentLibrary]?.[id]) {
      spec = componentLibrary[category as keyof typeof componentLibrary][id];
    } else {
      for (const cat of Object.keys(componentLibrary)) {
        if (componentLibrary[cat as keyof typeof componentLibrary][component.libraryComponentId]) {
          spec = componentLibrary[cat as keyof typeof componentLibrary][component.libraryComponentId];
          break;
        }
      }
    }
    
    if (!spec || !spec.pinPositions[pinId]) {
        console.error(`[DEBUG] getPinPosition: Pin ${pinId} not found on component spec ${component.libraryComponentId}.`);
        return null;
    }
    
    const pinLocalPos = spec.pinPositions[pinId];

    const position = {
      x: component.x + pinLocalPos.x,
      y: component.y + pinLocalPos.y,
    };
    return position;
  }, [components]);

  const calculateSmartPath = (startPos: {x:number, y:number}, endPos: {x:number, y:number}, allComponents: CanvasComponent[], wireIndex: number) => {
    const offset = wireIndex * 4;
    
    if (Math.abs(startPos.y - endPos.y) < 5) return `M ${startPos.x} ${startPos.y} L ${endPos.x} ${endPos.y}`;
    if (Math.abs(startPos.x - endPos.x) < 5) return `M ${startPos.x} ${startPos.y} L ${endPos.x} ${endPos.y}`;

    const midX = startPos.x + (endPos.x - startPos.x) * 0.6;
    
    const obstacleInPath = allComponents.some(comp => {
      const compX = comp.x;
      const compY = comp.y;
      const buffer = 50; // Boundary around component
      
      const isObstacle = (compX > Math.min(startPos.x, midX) - buffer && 
              compX < Math.max(startPos.x, midX) + buffer &&
              compY > Math.min(startPos.y, endPos.y) - buffer && 
              compY < Math.max(startPos.y, endPos.y) + buffer);

      // Don't consider start/end components as obstacles for their own wires
      return isObstacle && (comp.x !== startPos.x) && (comp.x !== endPos.x);
    });

    if (obstacleInPath) {
      const detourY = startPos.y < endPos.y ? startPos.y - 50 - offset : startPos.y + 50 + offset;
      return `M ${startPos.x} ${startPos.y} 
              L ${startPos.x + 30} ${startPos.y}
              L ${startPos.x + 30} ${detourY}
              L ${endPos.x - 30} ${detourY}
              L ${endPos.x - 30} ${endPos.y}
              L ${endPos.x} ${endPos.y}`;
    }

    return `M ${startPos.x} ${startPos.y} L ${midX + offset} ${startPos.y} L ${midX + offset} ${endPos.y} L ${endPos.x} ${endPos.y}`;
  };

  const zoom = viewBox.w / 1400;

  return (
    <div className="flex-1 w-full h-full bg-white touch-none" onMouseUp={handleMouseUp} style={{cursor: isPanning ? 'grabbing' : 'grab'}}>
      <svg
        ref={svgRef}
        className="w-full h-full border border-gray-200 rounded-md shadow-inner"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onWheel={handleWheel}
        onMouseDown={handleMouseDownOnCanvas}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`}
        preserveAspectRatio="xMidYMid meet"
      >
        <rect x={viewBox.x} y={viewBox.y} width={viewBox.w} height={viewBox.h} fill="white"/>
        <g id="connections">
          {connections.map((wire, i) => {
            const startPos = getPinPosition(wire.startComponentId, wire.startPinId);
            const endPos = getPinPosition(wire.endComponentId, wire.endPinId);
            
            if (!startPos || !endPos) return null;

            const path = calculateSmartPath(startPos, endPos, components, i);

            return (
              <path
                key={wire.id}
                d={path}
                stroke={wire.color}
                strokeWidth="2"
                fill="none"
                strokeLinejoin="round"
                strokeLinecap="round"
                className="animate-draw wire"
                onContextMenu={(e) => onWireContextMenu(e, wire.id)}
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
              console.log("[RENDER] Component type:", component.libraryComponentId);
              console.log("[RENDER] Component position:", component.x, component.y);
              console.log("[RENDER] Full component object:", component);

              if (!component || !component.libraryComponentId) {
                console.warn('Skipping rendering of invalid component data:', component);
                return null;
              }

              if (component.libraryComponentId.includes('arduino_uno')) {
                  console.log("[BYPASS] Inserted Arduino directly at", component.x, component.y);
                  const arduinoSVG = `
                    <g id="${component.instanceId}" transform="translate(${component.x}, ${component.y})">
                      <rect x="-100" y="-140" width="200" height="280" 
                            fill="#2A7F7E" stroke="#1A4A4A" stroke-width="2" rx="8"/>
                      <text x="0" y="0" text-anchor="middle" font-size="20" fill="white">ARDUINO UNO</text>
                      <circle cx="90" cy="-120" r="3" fill="#FFD700" data-pin="D13"/>
                      <text x="80" y="-117" text-anchor="end" font-size="10" fill="white">D13</text>
                      <circle cx="90" cy="-100" r="3" fill="#FFD700" data-pin="D12"/>
                      <text x="80" y="-97" text-anchor="end" font-size="10" fill="white">D12</text>
                      <circle cx="-90" cy="20" r="3" fill="#FFD700" data-pin="GND"/>
                      <text x="-80" y="23" text-anchor="start" font-size="10" fill="white">GND</text>
                      <circle cx="-90" cy="0" r="3" fill="#FFD700" data-pin="5V"/>
                      <text x="-80" y="3" text-anchor="start" font-size="10" fill="white">5V</text>
                    </g>
                  `;
                  return (
                    <g key={component.instanceId} onMouseDown={(e) => handleMouseDownOnComponent(e, component)} dangerouslySetInnerHTML={{ __html: arduinoSVG }} />
                  );
              }

              const [category, id] = component.libraryComponentId.split('/');
              if (!category || !id) {
                console.warn(`Skipping component with invalid libraryComponentId: ${component.libraryComponentId}`);
                return null;
              }
              let spec = componentLibrary[category as keyof typeof componentLibrary]?.[id];

              if (!spec) {
                for (const cat of Object.keys(componentLibrary)) {
                  if (componentLibrary[cat as keyof typeof componentLibrary][component.libraryComponentId]) {
                    spec = componentLibrary[cat as keyof typeof componentLibrary][component.libraryComponentId];
                    break;
                  }
                }
              }
              
              const libComponentFound = !!spec;
              console.log("[RENDER] Library component found:", libComponentFound);

              if(!spec) {
                console.warn(`Component spec not found for ${component.libraryComponentId}.`);
                return null;
              }
              
              if (spec && typeof spec.svg === 'function') {
                  console.log("[RENDER] Calling render with:", component.x, component.y, component.instanceId);
                  const svgString = spec.svg({ x: component.x, y: component.y, id: component.instanceId, color: component.color, value: component.value });
                  console.log("[RENDER] SVG result length:", svgString ? svgString.length : 'null');
                  console.log("[RENDER] First 200 chars of SVG:", svgString ? svgString.substring(0, 200) : 'null');

                  return (
                    <g
                      key={component.instanceId}
                      transform={`translate(${component.x}, ${component.y})`}
                      onMouseDown={(e) => handleMouseDownOnComponent(e, component)}
                      className="component"
                      style={{ animation: `fade-in 0.3s ${index * 0.1}s ease-in-out forwards`, opacity: 0 }}
                    >
                      <SvgWrapper
                        svgString={svgString}
                        width={component.width}
                        height={component.height}
                      />
                       {Array.from(Object.keys(spec.pinPositions)).map(pinId => (
                          <circle
                              key={pinId}
                              className="pin-connector"
                              cx={spec.pinPositions[pinId].x}
                              cy={spec.pinPositions[pinId].y}
                              r={4 / zoom}
                              fill="transparent"
                          />
                      ))}
                       {selectedComponentId === component.instanceId && (
                        <rect
                          x={-component.width/2 - (5/zoom)}
                          y={-component.height/2 - (5/zoom)}
                          width={component.width + (10/zoom)}
                          height={component.height + (10/zoom)}
                          fill="none"
                          stroke="hsl(var(--primary))"
                          strokeWidth={2 / zoom}
                          rx="4"
                        />
                      )}
                    </g>
                  );
              }
              
              // Fallback for non-functional SVG strings
              const svgString = spec.svg as string;

              return (
                <g
                  key={component.instanceId}
                  transform={`translate(${component.x}, ${component.y})`}
                  onMouseDown={(e) => handleMouseDownOnComponent(e, component)}
                  className="component"
                  style={{ animation: `fade-in 0.3s ${index * 0.1}s ease-in-out forwards`, opacity: 0 }}
                >
                  <SvgWrapper
                    svgString={svgString}
                    width={component.width}
                    height={component.height}
                  />
                  {Array.from(Object.keys(spec.pinPositions)).map(pinId => (
                      <circle
                          key={pinId}
                          className="pin-connector"
                          cx={spec.pinPositions[pinId].x}
                          cy={spec.pinPositions[pinId].y}
                          r={4 / zoom}
                          fill="transparent"
                      />
                  ))}
                   {selectedComponentId === component.instanceId && (
                    <rect
                      x={-component.width/2 - (5/zoom)}
                      y={-component.height/2 - (5/zoom)}
                      width={component.width + (10/zoom)}
                      height={component.height + (10/zoom)}
                      fill="none"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2 / zoom}
                      rx="4"
                    />
                  )}
                </g>
              );
            }).filter(Boolean)}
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
        .wire {
          pointer-events: auto;
          cursor: pointer;
        }
        .component {
          cursor: move;
        }
        .pin-connector {
          cursor: crosshair;
        }
      `}</style>
    </div>
  );
});

Canvas.displayName = "Canvas";
export default Canvas;

    
