
'use client';

import React, { useRef, useState, useEffect, useCallback, useMemo, forwardRef } from 'react';
import type { CanvasComponent, LibraryComponent, Wire } from '@/lib/types';
import { componentLibrary } from '@/lib/component-library';
import { SvgWrapper } from './svg-wrapper';
import { getBodyWorldRect, getPinWorldPosition } from '@/lib/geometry/transform';
import { getPinType as registryPinType, getSpecByType, getSpecForComponent } from '@/lib/pins/registry';
import { routeWires } from '@/lib/routing/router';

interface CanvasProps {
  components: CanvasComponent[];
  connections: Wire[];
  selectedComponentId: string | null;
  onAddComponent: (component: LibraryComponent, position: { x: number; y: number }) => void;
  onUpdateComponentPosition: (instanceId: string, position: { x: number; y: number }) => void;
  onSelectComponent: (instanceId: string | null) => void;
  onDeleteComponent: (instanceId: string) => void;
  onWireContextMenu: (e: React.MouseEvent, wireId: string) => void;
  onAddWire: (wire: Omit<Wire, 'id'>) => void;
  onDeleteWire?: (wireId: string) => void;
  onComponentContextMenu?: (e: React.MouseEvent, componentId: string) => void;
}

interface PinSelectionState {
  componentId: string;
  pinId: string;
  position: { x: number; y: number };
}

interface WireEndpointEditState {
  wireId: string;
  endpointType: 'start' | 'end';
  originalPosition: { x: number; y: number };
  mousePosition: { x: number; y: number };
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
  onAddWire,
  onDeleteWire,
  onComponentContextMenu,
}, ref) => {
  const internalSvgRef = useRef<SVGSVGElement>(null);
  const svgRef = (ref as React.RefObject<SVGSVGElement>) || internalSvgRef;
  const [viewBox, setViewBox] = useState({ x: 0, y: 0, w: 1600, h: 900 });
  const [isDraggingComponent, setIsDraggingComponent] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [selectedPin, setSelectedPin] = useState<PinSelectionState | null>(null);
  const [editingWireEndpoint, setEditingWireEndpoint] = useState<WireEndpointEditState | null>(null);
  const lastTouchDistance = useRef(0);
  const lastFitKey = useRef('');

  // Fit the viewBox to the schematic whenever a new schematic is loaded
  // (restored / generated / imported). Dragging components keeps the same
  // key, so the view does not jump while editing.
  useEffect(() => {
    if (components.length === 0) return;
    const key =
      components
        .map((c) => `${c.instanceId}:${c.libraryComponentId}`)
        .sort()
        .join(',') +
      '|' +
      connections
        .map((w) => `${w.startComponentId}:${w.startPinId}-${w.endComponentId}:${w.endPinId}`)
        .sort()
        .join(',');
    if (key === lastFitKey.current) return;
    lastFitKey.current = key;

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    const expand = (x: number, y: number, m = 0) => {
      minX = Math.min(minX, x - m);
      minY = Math.min(minY, y - m);
      maxX = Math.max(maxX, x + m);
      maxY = Math.max(maxY, y + m);
    };
    for (const comp of components) {
      const resolved = getSpecForComponent(comp);
      if (!resolved) continue;
      const rect = getBodyWorldRect(comp, resolved.spec);
      expand(rect.minX, rect.minY, 30);
      expand(rect.maxX, rect.maxY, 30);
      for (const pinId of Object.keys(resolved.spec.pinDefs ?? {})) {
        const p = getPinWorldPosition(comp, resolved.spec, pinId);
        if (p) expand(p.x, p.y, 10);
      }
    }
    if (!Number.isFinite(minX)) return;

    const pad = 60;
    const bw = maxX - minX + pad * 2;
    const bh = maxY - minY + pad * 2;
    const aspect = 1600 / 900;
    let w = bw;
    let h = bh;
    if (w / h < aspect) w = h * aspect;
    else h = w / aspect;
    if (w < 700) {
      const scale = 700 / w;
      w *= scale;
      h *= scale;
    }
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    setViewBox({ x: cx - w / 2, y: cy - h / 2, w, h });
  }, [components, connections]);

  // Utility function to get wires connected to a specific pin
  const getConnectedWires = useCallback((componentId: string, pinId: string): Wire[] => {
    return connections.filter(wire => 
      (wire.startComponentId === componentId && wire.startPinId === pinId) ||
      (wire.endComponentId === componentId && wire.endPinId === pinId)
    );
  }, [connections]);

  // Check if a pin has any connections
  const isPinConnected = useCallback((componentId: string, pinId: string): boolean => {
    return getConnectedWires(componentId, pinId).length > 0;
  }, [getConnectedWires]);

  // Get the other end of a wire connection
  const getWireOtherEnd = useCallback((wire: Wire, componentId: string, pinId: string) => {
    if (wire.startComponentId === componentId && wire.startPinId === pinId) {
      return { componentId: wire.endComponentId, pinId: wire.endPinId };
    } else if (wire.endComponentId === componentId && wire.endPinId === pinId) {
      return { componentId: wire.startComponentId, pinId: wire.startPinId };
    }
    return null;
  }, []);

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

  // Compute current zoom factor relative to the base canvas size
  const getCurrentZoom = useCallback(() => {
    return viewBox.w / 1600;
  }, [viewBox.w]);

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
      // Ctrl/Cmd + mouse wheel = Pan (scroll the canvas)
      const scale = viewBox.w / svg.clientWidth;
      setViewBox(v => ({ ...v, x: v.x + e.deltaX * scale, y: v.y + e.deltaY * scale }));
    } else {
      // Regular mouse wheel = Zoom in/out
      const mousePoint = getSVGPoint(e.clientX, e.clientY, false);
      setViewBox(prev => {
        // Calculate new zoom level
        const newW = prev.w * zoomDirection;
        const newH = prev.h * zoomDirection;

        // Add zoom constraints (min zoom: 0.1, max zoom: 5.0)
        const constrainedW = Math.max(160, Math.min(newW, 8000)); // Min width 160, max width 8000
        const constrainedH = Math.max(90, Math.min(newH, 4500)); // Maintain aspect ratio

        // Calculate new viewBox position to zoom around mouse cursor
        const newX = mousePoint.x - (mousePoint.x - prev.x) * (constrainedW / prev.w);
        const newY = mousePoint.y - (mousePoint.y - prev.y) * (constrainedH / prev.h);

        return { w: constrainedW, h: constrainedH, x: newX, y: newY };
      });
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

  const handleContextMenuOnComponent = (e: React.MouseEvent<SVGGElement>, component: CanvasComponent) => {
    e.preventDefault();
    e.stopPropagation();
    onComponentContextMenu?.(e, component.instanceId);
  };

  const handleContextMenuOnCanvas = (e: React.MouseEvent<SVGSVGElement>) => {
    // Check if Shift+Right-click (bypass for normal browser context menu)
    if (e.shiftKey) {
      return; // Allow normal browser context menu
    }

    e.preventDefault();

    // Get canvas boundaries
    const canvas = e.currentTarget;
    const rect = canvas.getBoundingClientRect();

    // Check if click is within canvas boundaries
    if (e.clientX >= rect.left && e.clientX <= rect.right &&
        e.clientY >= rect.top && e.clientY <= rect.bottom) {
      // Find the wire at this position - check both hit area and visible wire
      const wireElement = document.elementFromPoint(e.clientX, e.clientY);
      if (wireElement && (wireElement.classList.contains('wire') || wireElement.classList.contains('wire-hit-area'))) {
        let wireId = wireElement.id;
        // If we hit the hit-area, extract the actual wire ID
        if (wireId.endsWith('-hit')) {
          wireId = wireId.replace('-hit', '');
        }
        onWireContextMenu(e, wireId);
      }
    }
  };

  const handleWireClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (e.button !== 0) return; // Only handle left click
    
    // Check for wire endpoint editing
    const clickPosition = getSVGPoint(e.clientX, e.clientY);
    const endpointEdit = detectWireEndpointClick(clickPosition, connections);
    
    if (endpointEdit) {
      e.stopPropagation();
      setEditingWireEndpoint({
        ...endpointEdit,
        mousePosition: clickPosition
      });
      return;
    }
  };

  const detectWireEndpointClick = (clickPos: {x: number, y: number}, wires: Wire[]) => {
    // Scale detection radius by zoom so endpoints remain easy to pick at all zoom levels
    const ENDPOINT_CLICK_RADIUS = Math.max(10, 12 / getCurrentZoom());
    
    for (const wire of wires) {
      const startPos = getPinPosition(wire.startComponentId, wire.startPinId);
      const endPos = getPinPosition(wire.endComponentId, wire.endPinId);
      
      if (!startPos || !endPos) continue;
      
      // Check if click is near start endpoint
      const startDistance = Math.sqrt(
        Math.pow(clickPos.x - startPos.x, 2) + Math.pow(clickPos.y - startPos.y, 2)
      );
      
      if (startDistance <= ENDPOINT_CLICK_RADIUS) {
        return {
          wireId: wire.id,
          endpointType: 'start' as const,
          originalPosition: startPos
        };
      }
      
      // Check if click is near end endpoint
      const endDistance = Math.sqrt(
        Math.pow(clickPos.x - endPos.x, 2) + Math.pow(clickPos.y - endPos.y, 2)
      );
      
      if (endDistance <= ENDPOINT_CLICK_RADIUS) {
        return {
          wireId: wire.id,
          endpointType: 'end' as const,
          originalPosition: endPos
        };
      }
    }
    
    return null;
  };

  const handleMouseDownOnCanvas = (e: React.MouseEvent<SVGSVGElement>) => {
    // First check for wire endpoint editing on left click
    if (e.button === 0) {
      handleWireClick(e);
      
      // If we started editing a wire endpoint, don't do other actions  
      if (editingWireEndpoint) return;
    }

    if (e.button === 1 || e.button === 0) {
        // Start panning for middle-click OR left-click on empty canvas
        setIsPanning(true);
        setPanStart({ x: e.clientX, y: e.clientY });
        e.currentTarget.style.cursor = 'grabbing';
        
        // Also deselect components when left-clicking on empty canvas
        if (e.button === 0) {
            onSelectComponent(null);
            setSelectedPin(null); // Clear pin selection when clicking on empty canvas
        }
    }
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      if (selectedPin) {
        setSelectedPin(null);
      }
      if (editingWireEndpoint) {
        setEditingWireEndpoint(null);
      }
    }
  }, [selectedPin, editingWireEndpoint]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  const getPinPosition = useCallback((componentId: string, pinId: string) => {
    const component = components.find(c => c.instanceId === componentId);
    if (!component) return null;
    const resolved = getSpecForComponent(component);
    if (!resolved) return null;
    return getPinWorldPosition(component, resolved.spec, pinId);
  }, [components]);

  const determineWireColor = useCallback((startComponentId: string, startPinId: string, endComponentId: string, endPinId: string) => {
    const startComponent = components.find(c => c.instanceId === startComponentId);
    const endComponent = components.find(c => c.instanceId === endComponentId);

    if (!startComponent || !endComponent) return '#E03131'; // Default to red

    // Get component specs
    const startSpec = getComponentSpec(startComponent);
    const endSpec = getComponentSpec(endComponent);

    if (!startSpec || !endSpec) return '#E03131';

    // Check if either pin is a ground pin
    const startPinType = getPinType(startComponent, startPinId, startSpec);
    const endPinType = getPinType(endComponent, endPinId, endSpec);

    if (startPinType === 'ground' || endPinType === 'ground') {
      return '#1F2937'; // Charcoal for ground connections
    }

    // Check if either pin is a power pin (5V, 3.3V, VIN)
    if (['5V', '3.3V', 'VIN'].includes(startPinId) || ['5V', '3.3V', 'VIN'].includes(endPinId)) {
      return '#E03131'; // Red for power connections
    }

    // Check if either pin is a power pin based on pin type
    if (startPinType === 'power' || endPinType === 'power') {
      return '#E03131'; // Red for power connections
    }

    // Default to blue for signal connections
    return '#2563EB'; // Blue for signal connections
  }, [components]);

  const getComponentSpec = useCallback((component: CanvasComponent) => {
    return getSpecForComponent(component)?.spec ?? null;
  }, []);

  const getPinType = useCallback((component: CanvasComponent, pinId: string, spec: any) => {
    const resolved = spec ?? getComponentSpec(component);
    if (!resolved) return 'signal';
    return registryPinType(resolved, pinId);
  }, [getComponentSpec]);

  const getPinColor = useCallback((component: CanvasComponent, pinId: string, spec: any) => {
    const pinType = getPinType(component, pinId, spec);

    switch (pinType) {
      case 'power':
        return '#FF6B6B'; // Light red for power pins
      case 'ground':
        return '#666666'; // Dark gray for ground pins
      case 'signal':
      default:
        return '#FFD700'; // Gold for signal pins
    }
  }, [getPinType]);

  const handlePinClick = useCallback((e: React.MouseEvent<SVGCircleElement>, componentId: string, pinId: string) => {
    e.stopPropagation();

    // Check if this pin has existing connections
    const connectedWires = getConnectedWires(componentId, pinId);
    const isConnected = connectedWires.length > 0;

    // Handle Ctrl/Cmd + click for disconnection
    if ((e.ctrlKey || e.metaKey) && isConnected && onDeleteWire) {
      // Disconnect all wires from this pin
      connectedWires.forEach(wire => {
        onDeleteWire(wire.id);
      });
      setSelectedPin(null);
      return;
    }

    if (selectedPin) {
      // Second pin clicked - create wire connection
      const pinPosition = getPinPosition(componentId, pinId);
      if (!pinPosition) return;

      // Check if trying to connect same pin or same component
      if (selectedPin.componentId === componentId && selectedPin.pinId === pinId) {
        setSelectedPin(null);
        return;
      }

      // If clicking on a connected pin, offer to disconnect first
      if (isConnected) {
        // For now, just show a warning - could be enhanced with a dialog
        console.warn(`Pin ${componentId}:${pinId} already has connections. Use Ctrl+click to disconnect first.`);
        setSelectedPin(null);
        return;
      }

      // Create wire connection with automatic color assignment
      const wire: Omit<Wire, 'id'> = {
        startComponentId: selectedPin.componentId,
        startPinId: selectedPin.pinId,
        endComponentId: componentId,
        endPinId: pinId,
        color: determineWireColor(selectedPin.componentId, selectedPin.pinId, componentId, pinId)
      };

      onAddWire(wire);
      setSelectedPin(null);
    } else {
      // First pin clicked - select it or show connection options
      const pinPosition = getPinPosition(componentId, pinId);
      if (!pinPosition) return;

      if (isConnected) {
        // Connected pin clicked - show visual feedback and enable reconnection
        setSelectedPin({
          componentId,
          pinId,
          position: pinPosition
        });
      } else {
        // Empty pin clicked - start new connection
        setSelectedPin({
          componentId,
          pinId,
          position: pinPosition
        });
      }
    }
  }, [selectedPin, getPinPosition, onAddWire, onDeleteWire, getConnectedWires, determineWireColor]);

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
    if (editingWireEndpoint) {
      // Update mouse position for wire endpoint editing preview
      const { x, y } = getSVGPoint(e.clientX, e.clientY);
      setEditingWireEndpoint(prev => prev ? { ...prev, mousePosition: { x, y } } : null);
    }
  };

  const handleMouseUp = (e: React.MouseEvent<SVGSVGElement>) => {
    setIsDraggingComponent(null);
    if(isPanning) {
        setIsPanning(false);
        // Reset cursor to default grab cursor
        e.currentTarget.style.cursor = 'grab';
    }
    if (editingWireEndpoint) {
        // Handle wire endpoint drop
        handleWireEndpointDrop(e);
    }
  };

  const handleWireEndpointDrop = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!editingWireEndpoint) return;
    
    const dropPosition = getSVGPoint(e.clientX, e.clientY);
    const targetPin = findPinAtPosition(dropPosition, components);
    
    if (targetPin) {
      // Update the wire connection
      const wireToUpdate = connections.find(w => w.id === editingWireEndpoint.wireId);
      if (wireToUpdate && onDeleteWire && onAddWire) {
        // Create new wire with updated endpoint
        const newWire: Omit<Wire, 'id'> = {
          startComponentId: editingWireEndpoint.endpointType === 'start' ? targetPin.componentId : wireToUpdate.startComponentId,
          startPinId: editingWireEndpoint.endpointType === 'start' ? targetPin.pinId : wireToUpdate.startPinId,
          endComponentId: editingWireEndpoint.endpointType === 'end' ? targetPin.componentId : wireToUpdate.endComponentId,
          endPinId: editingWireEndpoint.endpointType === 'end' ? targetPin.pinId : wireToUpdate.endPinId,
          color: wireToUpdate.color
        };
        
        // Remove old wire and add new one
        onDeleteWire(editingWireEndpoint.wireId);
        onAddWire(newWire);
      }
    }
    
    // Clear editing state
    setEditingWireEndpoint(null);
  };

  const findPinAtPosition = (position: { x: number; y: number }, allComponents: CanvasComponent[]) => {
    // Scale the drop radius with zoom so pins remain usable
    const PIN_DROP_RADIUS = Math.max(10, 15 / getCurrentZoom());
    
    for (const component of allComponents) {
      const spec = getComponentSpec(component);
      if (!spec || !spec.pinPositions) continue;
      
      for (const pinId of Object.keys(spec.pinPositions)) {
        const pinPosition = getPinPosition(component.instanceId, pinId);
        if (!pinPosition) continue;
        
        const distance = Math.sqrt(
          Math.pow(position.x - pinPosition.x, 2) + Math.pow(position.y - pinPosition.y, 2)
        );
        
        if (distance <= PIN_DROP_RADIUS) {
          return { componentId: component.instanceId, pinId };
        }
      }
    }
    
    return null;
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
  

  // --- Wire routing (pure, memoised; no render-time side effects) -----------
  const routing = useMemo(
    () => routeWires(components, connections),
    [components, connections]
  );

  const zoom = viewBox.w / 1600;
  const wireW = Math.max(2.6, 2.6 / zoom);
  const shadowW = wireW + 1.3;

  return (
    <div className="flex-1 w-full h-full bg-[#F4F6F8] touch-none" style={{cursor: isPanning ? 'grabbing' : 'grab'}}>
      <svg
        ref={svgRef}
        id="schematic-canvas"
        className="w-full h-full border border-slate-200/70 rounded-xl shadow-sm"
        style={{ fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif" }}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onWheel={handleWheel}
        onMouseDown={handleMouseDownOnCanvas}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onContextMenu={handleContextMenuOnCanvas}
        viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`}
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <pattern id="workspace-dots" width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="1" fill="#D7DEE6" opacity="0.6" />
          </pattern>
        </defs>
        {/* Workspace background + dot grid */}
        <rect x={viewBox.x} y={viewBox.y} width={viewBox.w} height={viewBox.h} fill="#FAFAF8" />
        <rect x={viewBox.x} y={viewBox.y} width={viewBox.w} height={viewBox.h} fill="url(#workspace-dots)" />
        <g id="connections">
          {connections.map((wire, i) => {
            const routed = routing.byWireId[wire.id];
            if (!routed || routed.hops.length > 0) return null;
            return (
              <g key={wire.id}>
                {/* Soft shadow under the wire for a physical jumper look */}
                <path
                  d={routed.pathD}
                  stroke="rgba(15,23,42,0.18)"
                  strokeWidth={shadowW}
                  fill="none"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  transform="translate(0.5 1.2)"
                  pointerEvents="none"
                />
                {/* Invisible wider hit area for better right-click detection */}
                <path
                  d={routed.pathD}
                  stroke="transparent"
                  strokeWidth={Math.max(10, 10 / zoom)}
                  fill="none"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  className="wire-hit-area"
                  id={`${wire.id}-hit`}
                  style={{ cursor: 'pointer' }}
                />
                {/* Visible wire */}
                <path
                  d={routed.pathD}
                  stroke={wire.color}
                  strokeWidth={wireW}
                  fill="none"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  className="wire"
                  id={wire.id}
                  style={{ pointerEvents: 'none', animationDelay: `${i * 0.03}s` }}
                />
              </g>
            );
          })}
          {/* Wires with hop arcs are drawn on top with a thin white halo so the
              bridge reads clearly over the wire being crossed. */}
          {connections.map((wire, i) => {
            const routed = routing.byWireId[wire.id];
            if (!routed || routed.hops.length === 0) return null;
            return (
              <g key={`${wire.id}-hop`}>
                <path
                  d={routed.pathD}
                  stroke="rgba(15,23,42,0.18)"
                  strokeWidth={shadowW}
                  fill="none"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  transform="translate(0.5 1.2)"
                  pointerEvents="none"
                />
                <path
                  d={routed.pathD}
                  stroke="#FFFFFF"
                  strokeWidth={wireW + 2.4}
                  fill="none"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  pointerEvents="none"
                />
                <path
                  d={routed.pathD}
                  stroke="transparent"
                  strokeWidth={Math.max(10, 10 / zoom)}
                  fill="none"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  className="wire-hit-area"
                  id={`${wire.id}-hit`}
                  style={{ cursor: 'pointer' }}
                />
                <path
                  d={routed.pathD}
                  stroke={wire.color}
                  strokeWidth={wireW}
                  fill="none"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  className="wire"
                  id={wire.id}
                  style={{ pointerEvents: 'none', animationDelay: `${i * 0.03}s` }}
                />
              </g>
            );
          })}
          {/* Junction dots at same-net T-junctions / trunk taps */}
          {routing.junctions.map((j, idx) => (
            <circle
              key={`junction-${idx}`}
              cx={j.x}
              cy={j.y}
              r={Math.max(2.6, 2.6 / zoom)}
              fill={j.color}
              stroke="rgba(255,255,255,0.65)"
              strokeWidth={0.6 / zoom}
              pointerEvents="none"
            />
          ))}
        </g>
        
        <g id="components">
            {/* Preview wire during pin selection */}
            {selectedPin && (
              <path
                d={`M ${selectedPin.position.x} ${selectedPin.position.y} L ${selectedPin.position.x + 50} ${selectedPin.position.y}`}
                stroke="#888888"
                strokeWidth="2"
                strokeDasharray="5,5"
                fill="none"
                opacity="0.7"
                className="wire-preview"
              />
            )}
            
            {/* Preview wire during endpoint editing */}
            {editingWireEndpoint && (() => {
              const editedWire = connections.find(w => w.id === editingWireEndpoint.wireId);
              if (!editedWire) return null;
              
              const startPos = editingWireEndpoint.endpointType === 'start' 
                ? editingWireEndpoint.mousePosition
                : getPinPosition(editedWire.startComponentId, editedWire.startPinId);
              const endPos = editingWireEndpoint.endpointType === 'end'
                ? editingWireEndpoint.mousePosition  
                : getPinPosition(editedWire.endComponentId, editedWire.endPinId);
                
              if (!startPos || !endPos) return null;
              
              return (
                <g>
                  {/* Preview wire path */}
                  <path
                    d={`M ${startPos.x} ${startPos.y} L ${endPos.x} ${endPos.y}`}
                    stroke={editedWire.color}
                    strokeWidth="3"
                    strokeDasharray="8,4"
                    fill="none"
                    opacity="0.7"
                  />
                  {/* Highlight the endpoint being edited */}
                  <circle
                    cx={editingWireEndpoint.mousePosition.x}
                    cy={editingWireEndpoint.mousePosition.y}
                    r="6"
                    fill="rgba(255, 107, 107, 0.5)"
                    stroke="#FF6B6B"
                    strokeWidth="2"
                  />
                </g>
              );
            })()}

            {components.map((component, index) => {
              if (!component || !component.libraryComponentId) {
                console.warn('Skipping rendering of invalid component data:', component);
                return null;
              }

              const resolved = getSpecForComponent(component);
              const spec = resolved?.spec;
              if (!spec) {
                console.warn(`Component spec not found for ${component.libraryComponentId}.`);
                return null;
              }

              if (typeof spec.svg !== 'function') {
                console.warn(`Component spec for ${component.libraryComponentId} has an invalid svg property.`);
                return null;
              }

              const svgProps = {
                x: component.x,
                y: component.y,
                id: component.instanceId,
                color: component.color,
                value: component.value,
                rotation: component.rotation,
              };

              const svgString = spec.svg(svgProps);
              const rotation = component.rotation ?? 0;

              return (
                <g
                  key={component.instanceId}
                  onMouseDown={(e) => handleMouseDownOnComponent(e, component)}
                  onContextMenu={(e) => handleContextMenuOnComponent(e, component)}
                  className="component"
                  style={{ animation: `fade-in 0.3s ${index * 0.1}s ease-in-out forwards`, opacity: 0 }}
                >
                  <g transform={rotation ? `rotate(${rotation} ${component.x} ${component.y})` : undefined}>
                    <SvgWrapper
                      svgString={svgString}
                      width={component.width}
                      height={component.height}
                    />
                  </g>
                    {Array.from(Object.keys(spec.pinDefs ?? spec.pinPositions ?? {})).map(pinId => {
                      const pinPosition = getPinWorldPosition(component, spec, pinId);
                      if (!pinPosition) return null;
                      const isSelected = selectedPin &&
                        selectedPin.componentId === component.instanceId &&
                        selectedPin.pinId === pinId;
                      
                      const isConnected = isPinConnected(component.instanceId, pinId);

                      return (
                        <g key={pinId}>
                          {/* Outer glow for selected pins */}
                          {isSelected && (
                            <circle
                              cx={pinPosition.x}
                              cy={pinPosition.y}
                              r={7 / zoom}
                              fill="none"
                              stroke="#E03131"
                              strokeWidth={1.8 / zoom}
                              opacity="0.6"
                            />
                          )}

                          {/* Transparent hit target; the component symbol draws
                              the physical socket/lead contact underneath.
                              Connected pins show no extra marker so the wire
                              terminates cleanly into the pin. */}
                          <circle
                            className="pin-connector"
                            cx={pinPosition.x}
                            cy={pinPosition.y}
                            r={Math.max(4, 4 / zoom)}
                            fill={isSelected ? "rgba(224,49,49,0.25)" : "transparent"}
                            stroke={isSelected ? "#E03131" : isConnected ? "transparent" : "rgba(148,163,184,0.55)"}
                            strokeWidth={1 / zoom}
                            style={{ cursor: 'crosshair', pointerEvents: 'all' }}
                            onClick={(e) => handlePinClick(e, component.instanceId, pinId)}
                          />

                          {/* Pin name on hover only — labels live inside the
                              component symbol so wires never cover the pinout. */}
                          <title>{pinId}</title>
                        </g>
                      );
                    })}
                    {selectedComponentId === component.instanceId && (
                    <rect
                      x={component.x - component.width/2 - (5/zoom)}
                      y={component.y - component.height/2 - (5/zoom)}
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

        .wire:hover {
          filter: brightness(1.12);
          stroke-width: ${Math.max(3.6, 3.6 / zoom)}px;
        }

        .wire-hit-area:hover + .wire {
          filter: brightness(1.12);
          stroke-width: ${Math.max(3.6, 3.6 / zoom)}px;
        }
        .component {
          cursor: move;
          z-index: 10;
        }

        .component svg {
          z-index: 10;
        }
        .pin-connector {
          cursor: crosshair;
          transition: all 0.15s ease;
        }

        .pin-connector:hover {
          fill: rgba(224, 49, 49, 0.18) !important;
          stroke: #E03131 !important;
          stroke-width: 1.4px;
        }
      `}</style>
    </div>
  );
});

Canvas.displayName = "Canvas";
export default Canvas;

    