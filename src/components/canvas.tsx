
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
    const ENDPOINT_CLICK_RADIUS = 12; // Pixels within endpoint to detect click
    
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
        if (componentLibrary[cat as keyof typeof componentLibrary]?.[id]) {
          spec = componentLibrary[cat as keyof typeof componentLibrary][id];
          break;
        }
      }
    }

    if (!spec || !spec.pinPositions[pinId]) {
        console.error(`[DEBUG] getPinPosition: Pin ${pinId} not found on component spec ${component.libraryComponentId}. Available pins:`, spec ? Object.keys(spec.pinPositions) : 'none');
        return null;
    }

    const pinLocalPos = spec.pinPositions[pinId];

    const position = {
      x: component.x + pinLocalPos.x,
      y: component.y + pinLocalPos.y,
    };
    return position;
  }, [components]);

  const determineWireColor = useCallback((startComponentId: string, startPinId: string, endComponentId: string, endPinId: string) => {
    const startComponent = components.find(c => c.instanceId === startComponentId);
    const endComponent = components.find(c => c.instanceId === endComponentId);

    if (!startComponent || !endComponent) return '#FF0000'; // Default to red

    // Get component specs
    const startSpec = getComponentSpec(startComponent);
    const endSpec = getComponentSpec(endComponent);

    if (!startSpec || !endSpec) return '#FF0000';

    // Check if either pin is a ground pin
    const startPinType = getPinType(startComponent, startPinId, startSpec);
    const endPinType = getPinType(endComponent, endPinId, endSpec);

    if (startPinType === 'ground' || endPinType === 'ground') {
      return '#000000'; // Black for ground connections
    }

    // Check if either pin is a power pin (5V, 3.3V, VIN)
    if (['5V', '3.3V', 'VIN'].includes(startPinId) || ['5V', '3.3V', 'VIN'].includes(endPinId)) {
      return '#FF0000'; // Red for power connections
    }

    // Check if either pin is a power pin based on pin type
    if (startPinType === 'power' || endPinType === 'power') {
      return '#FF0000'; // Red for power connections
    }

    // Default to blue for signal connections
    return '#0066CC'; // Blue for signal connections
  }, [components]);

  const getComponentSpec = useCallback((component: CanvasComponent) => {
    const [category, id] = component.libraryComponentId.split('/');
    if (id && componentLibrary[category as keyof typeof componentLibrary]?.[id]) {
      return componentLibrary[category as keyof typeof componentLibrary][id];
    }
    for (const cat of Object.keys(componentLibrary)) {
      if (componentLibrary[cat as keyof typeof componentLibrary]?.[id]) {
        return componentLibrary[cat as keyof typeof componentLibrary][id];
      }
    }
    return null;
  }, []);

  const getPinType = useCallback((component: CanvasComponent, pinId: string, spec: any) => {
    // Check if it's a power pin
    if (['5V', '3.3V', 'VIN'].includes(pinId)) {
      return 'power';
    }

    // Check if it's a ground pin
    if (['GND', 'GND_1', 'GND_2'].includes(pinId)) {
      return 'ground';
    }

    // Check analog pins (typically signal)
    if (pinId.startsWith('A')) {
      return 'signal';
    }

    // Check digital pins (typically signal)
    if (pinId.startsWith('D')) {
      return 'signal';
    }

    // Check component-specific pins
    if (spec && spec.pins) {
      for (const [category, pins] of Object.entries(spec.pins)) {
        if (Array.isArray(pins) && pins.includes(pinId)) {
          if (category === 'power') return 'power';
          if (category === 'main' && ['positive', 'negative'].includes(pinId)) {
            return pinId === 'positive' ? 'power' : 'ground';
          }
          if (category === 'main' && ['VCC', 'GND'].includes(pinId)) {
            return pinId === 'VCC' ? 'power' : 'ground';
          }
        }
      }
    }

    return 'signal'; // Default
  }, []);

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
    const PIN_DROP_RADIUS = 15; // Pixels within pin to accept drop
    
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

  const getComponentSpec = (component: CanvasComponent) => {
    const [category, id] = component.libraryComponentId.split('/');
    if (id && componentLibrary[category as keyof typeof componentLibrary]?.[id]) {
      return componentLibrary[category as keyof typeof componentLibrary][id];
    }
    
    // Fallback search
    for (const cat of Object.keys(componentLibrary)) {
      if (componentLibrary[cat as keyof typeof componentLibrary]?.[id]) {
        return componentLibrary[cat as keyof typeof componentLibrary][id];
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
  

  // Wire segment tracking for collision detection
  const usedWireSegments = useRef<Array<{x1: number, y1: number, x2: number, y2: number}>>([]);

  const calculateSmartPath = (startPos: {x:number, y:number}, endPos: {x:number, y:number}, allComponents: CanvasComponent[], wireIndex: number) => {
    // Reset wire segments tracking on first wire of each render
    if (wireIndex === 0) {
      usedWireSegments.current = [];
    }

    // Try multiple routing strategies and pick the best one
    const strategies = [
      () => tryDirectRoute(startPos, endPos),
      () => tryLShapedRoute(startPos, endPos, 'horizontal-first'),
      () => tryLShapedRoute(startPos, endPos, 'vertical-first'),  
      () => tryDetourRoute(startPos, endPos, allComponents, 'above'),
      () => tryDetourRoute(startPos, endPos, allComponents, 'below'),
      () => tryDetourRoute(startPos, endPos, allComponents, 'left'),
      () => tryDetourRoute(startPos, endPos, allComponents, 'right')
    ];

    for (const strategy of strategies) {
      const result = strategy();
      if (result && !hasWireCollision(result.segments)) {
        // Store the segments for future collision detection
        usedWireSegments.current.push(...result.segments);
        return result.path;
      }
    }

    // Fallback: use original algorithm with better spacing
    const smartOffset = calculateDynamicOffset(startPos, endPos, wireIndex);
    const fallbackPath = createFallbackPath(startPos, endPos, smartOffset);
    usedWireSegments.current.push(...pathToSegments(fallbackPath));
    return fallbackPath;
  };

  const tryDirectRoute = (start: {x:number, y:number}, end: {x:number, y:number}) => {
    // Direct line - only for very close points
    if (Math.abs(start.x - end.x) < 10 && Math.abs(start.y - end.y) < 10) {
      const path = `M ${start.x} ${start.y} L ${end.x} ${end.y}`;
      return {
        path,
        segments: [{x1: start.x, y1: start.y, x2: end.x, y2: end.y}]
      };
    }
    return null;
  };

  const tryLShapedRoute = (start: {x:number, y:number}, end: {x:number, y:number}, direction: 'horizontal-first' | 'vertical-first') => {
    let path: string;
    let segments: Array<{x1: number, y1: number, x2: number, y2: number}>;

    if (direction === 'horizontal-first') {
      // Go horizontal first, then vertical
      path = `M ${start.x} ${start.y} L ${end.x} ${start.y} L ${end.x} ${end.y}`;
      segments = [
        {x1: start.x, y1: start.y, x2: end.x, y2: start.y},
        {x1: end.x, y1: start.y, x2: end.x, y2: end.y}
      ];
    } else {
      // Go vertical first, then horizontal  
      path = `M ${start.x} ${start.y} L ${start.x} ${end.y} L ${end.x} ${end.y}`;
      segments = [
        {x1: start.x, y1: start.y, x2: start.x, y2: end.y},
        {x1: start.x, y1: end.y, x2: end.x, y2: end.y}
      ];
    }

    return { path, segments };
  };

  const tryDetourRoute = (start: {x:number, y:number}, end: {x:number, y:number}, allComponents: CanvasComponent[], direction: 'above' | 'below' | 'left' | 'right') => {
    const DETOUR_DISTANCE = 40;
    const COMPONENT_BUFFER = 60;
    
    let detourPoint: {x: number, y: number};
    
    switch (direction) {
      case 'above':
        detourPoint = {x: start.x + (end.x - start.x) * 0.5, y: Math.min(start.y, end.y) - DETOUR_DISTANCE};
        break;
      case 'below':
        detourPoint = {x: start.x + (end.x - start.x) * 0.5, y: Math.max(start.y, end.y) + DETOUR_DISTANCE};
        break;
      case 'left':
        detourPoint = {x: Math.min(start.x, end.x) - DETOUR_DISTANCE, y: start.y + (end.y - start.y) * 0.5};
        break;
      case 'right':
        detourPoint = {x: Math.max(start.x, end.x) + DETOUR_DISTANCE, y: start.y + (end.y - start.y) * 0.5};
        break;
    }

    // Check if detour route conflicts with components
    const hasComponentConflict = allComponents.some(comp => {
      const distToDetour = Math.sqrt(Math.pow(comp.x - detourPoint.x, 2) + Math.pow(comp.y - detourPoint.y, 2));
      return distToDetour < COMPONENT_BUFFER;
    });

    if (hasComponentConflict) return null;

    const path = `M ${start.x} ${start.y} L ${detourPoint.x} ${detourPoint.y} L ${end.x} ${end.y}`;
    const segments = [
      {x1: start.x, y1: start.y, x2: detourPoint.x, y2: detourPoint.y},
      {x1: detourPoint.x, y1: detourPoint.y, x2: end.x, y2: end.y}
    ];

    return { path, segments };
  };

  const hasWireCollision = (newSegments: Array<{x1: number, y1: number, x2: number, y2: number}>) => {
    const WIRE_SPACING = 15; // Minimum distance between wire segments
    
    return usedWireSegments.current.some(existingSegment => {
      return newSegments.some(newSegment => {
        return getSegmentDistance(existingSegment, newSegment) < WIRE_SPACING;
      });
    });
  };

  const getSegmentDistance = (seg1: {x1: number, y1: number, x2: number, y2: number}, seg2: {x1: number, y1: number, x2: number, y2: number}) => {
    // Calculate minimum distance between two line segments
    const points1 = [{x: seg1.x1, y: seg1.y1}, {x: seg1.x2, y: seg1.y2}];
    const points2 = [{x: seg2.x1, y: seg2.y1}, {x: seg2.x2, y: seg2.y2}];
    
    let minDist = Infinity;
    
    // Check distance from each endpoint to the other segment
    points1.forEach(p1 => {
      const dist = pointToSegmentDistance(p1, seg2);
      minDist = Math.min(minDist, dist);
    });
    
    points2.forEach(p2 => {
      const dist = pointToSegmentDistance(p2, seg1);
      minDist = Math.min(minDist, dist);
    });
    
    return minDist;
  };

  const pointToSegmentDistance = (point: {x: number, y: number}, segment: {x1: number, y1: number, x2: number, y2: number}) => {
    const A = point.x - segment.x1;
    const B = point.y - segment.y1;
    const C = segment.x2 - segment.x1;
    const D = segment.y2 - segment.y1;

    const dot = A * C + B * D;
    const lenSq = C * C + D * D;
    
    if (lenSq === 0) return Math.sqrt(A * A + B * B);
    
    const param = Math.max(0, Math.min(1, dot / lenSq));
    const projection = {
      x: segment.x1 + param * C,
      y: segment.y1 + param * D
    };
    
    const dx = point.x - projection.x;
    const dy = point.y - projection.y;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const calculateDynamicOffset = (start: {x:number, y:number}, end: {x:number, y:number}, wireIndex: number) => {
    // Calculate how many wires are in this area
    const area = {
      minX: Math.min(start.x, end.x) - 50,
      maxX: Math.max(start.x, end.x) + 50,
      minY: Math.min(start.y, end.y) - 50,
      maxY: Math.max(start.y, end.y) + 50
    };
    
    const wiresInArea = usedWireSegments.current.filter(segment => {
      return (segment.x1 >= area.minX && segment.x1 <= area.maxX && 
              segment.y1 >= area.minY && segment.y1 <= area.maxY) ||
             (segment.x2 >= area.minX && segment.x2 <= area.maxX &&
              segment.y2 >= area.minY && segment.y2 <= area.maxY);
    }).length;
    
    // Increase spacing in crowded areas
    const baseSpacing = 8;
    const crowdedSpacing = Math.max(12, wiresInArea * 4);
    return wireIndex * (wiresInArea > 3 ? crowdedSpacing : baseSpacing);
  };

  const createFallbackPath = (start: {x:number, y:number}, end: {x:number, y:number}, offset: number) => {
    const midX = start.x + (end.x - start.x) * 0.6 + offset;
    return `M ${start.x} ${start.y} L ${midX} ${start.y} L ${midX} ${end.y} L ${end.x} ${end.y}`;
  };

  const pathToSegments = (pathString: string) => {
    // Convert SVG path to line segments for collision tracking
    const segments: Array<{x1: number, y1: number, x2: number, y2: number}> = [];
    const commands = pathString.match(/[ML]\s*[-\d.]+\s*[-\d.]+/g) || [];
    
    let currentPos = {x: 0, y: 0};
    
    commands.forEach((cmd, index) => {
      const parts = cmd.trim().split(/\s+/);
      const command = parts[0];
      const x = parseFloat(parts[1]);
      const y = parseFloat(parts[2]);
      
      if (command === 'M') {
        currentPos = {x, y};
      } else if (command === 'L') {
        segments.push({x1: currentPos.x, y1: currentPos.y, x2: x, y2: y});
        currentPos = {x, y};
      }
    });
    
    return segments;
  };

  const zoom = viewBox.w / 1600;

  return (
    <div className="flex-1 w-full h-full bg-white touch-none" style={{cursor: isPanning ? 'grabbing' : 'grab'}}>
      <svg
        ref={svgRef}
        id="schematic-canvas"
        className="w-full h-full border border-gray-200 rounded-md shadow-inner"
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
        <g id="connections">
          {connections.map((wire, i) => {
            const startPos = getPinPosition(wire.startComponentId, wire.startPinId);
            const endPos = getPinPosition(wire.endComponentId, wire.endPinId);

            if (!startPos || !endPos) return null;

            const path = calculateSmartPath(startPos, endPos, components, i);

            return (
              <g key={wire.id}>
                {/* Invisible wider hit area for better right-click detection */}
                <path
                  d={path}
                  stroke="transparent"
                  strokeWidth={Math.max(10, 10 / zoom)}
                  fill="none"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  className="wire-hit-area"
                  id={`${wire.id}-hit`}
                  style={{ cursor: 'pointer' }}
                />
                {/* Visible wire with increased thickness */}
                <path
                  d={path}
                  stroke={wire.color}
                  strokeWidth={Math.max(5, 5 / zoom)}
                  fill="none"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  className="animate-draw wire"
                  id={wire.id}
                  style={{
                      animationDelay: `${i * 0.05}s`,
                      strokeDasharray: 500,
                      strokeDashoffset: 500,
                      pointerEvents: 'none'
                  }}
                />
              </g>
            );
          })}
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

              const [category, id] = component.libraryComponentId.split('/');
              if (!category || !id) {
                console.warn(`Skipping component with invalid libraryComponentId: ${component.libraryComponentId}`);
                return null;
              }
              let spec = componentLibrary[category as keyof typeof componentLibrary]?.[id];

              if (!spec) {
                for (const cat of Object.keys(componentLibrary)) {
                  if (componentLibrary[cat as keyof typeof componentLibrary]?.[id]) {
                    spec = componentLibrary[cat as keyof typeof componentLibrary][id];
                    break;
                  }
                }
              }

              if(!spec) {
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

              return (
                <g
                  key={component.instanceId}
                  onMouseDown={(e) => handleMouseDownOnComponent(e, component)}
                  onContextMenu={(e) => handleContextMenuOnComponent(e, component)}
                  className="component"
                  style={{ animation: `fade-in 0.3s ${index * 0.1}s ease-in-out forwards`, opacity: 0 }}
                >
                  <SvgWrapper
                    svgString={svgString}
                    width={component.width}
                    height={component.height}
                  />
                    {Array.from(Object.keys(spec.pinPositions)).map(pinId => {
                      const pinPosition = {
                        x: component.x + spec.pinPositions[pinId].x,
                        y: component.y + spec.pinPositions[pinId].y
                      };
                      const isSelected = selectedPin &&
                        selectedPin.componentId === component.instanceId &&
                        selectedPin.pinId === pinId;
                      
                      const isConnected = isPinConnected(component.instanceId, pinId);

                      // Determine pin color based on connection state and pin type
                      let pinColor;
                      if (isSelected) {
                        pinColor = "#FF0000"; // Red for selected
                      } else if (isConnected) {
                        pinColor = "#FF8C00"; // Orange for connected pins
                      } else {
                        pinColor = getPinColor(component, pinId, spec); // Default color for available pins
                      }

                      return (
                        <g key={pinId}>
                          {/* Outer glow for selected pins */}
                          {isSelected && (
                            <circle
                              cx={pinPosition.x}
                              cy={pinPosition.y}
                              r={8 / zoom}
                              fill="none"
                              stroke="#FF6B6B"
                              strokeWidth={2 / zoom}
                              opacity="0.5"
                            />
                          )}

                          {/* Main pin circle */}
                          <circle
                            className="pin-connector"
                            cx={pinPosition.x}
                            cy={pinPosition.y}
                            r={4 / zoom}
                            fill={pinColor}
                            stroke={isSelected ? "#FF0000" : (isConnected ? "#FF4500" : "#FFD700")}
                            strokeWidth={1 / zoom}
                            style={{ cursor: 'crosshair' }}
                            onClick={(e) => handlePinClick(e, component.instanceId, pinId)}
                          />

                          {/* Pin label for better identification */}
                          <text
                            x={pinPosition.x + (8 / zoom)}
                            y={pinPosition.y + (2 / zoom)}
                            fontSize={8 / zoom}
                            fill="#333"
                            textAnchor="start"
                            style={{ pointerEvents: 'none' }}
                          >
                            {pinId}
                          </text>
                        </g>
                      );
                    })}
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

        .wire:hover {
          filter: brightness(1.2);
          stroke-width: ${Math.max(7, 7 / zoom)}px;
        }
        
        .wire-hit-area:hover + .wire {
          filter: brightness(1.2);
          stroke-width: ${Math.max(7, 7 / zoom)}px;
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
          transition: all 0.2s ease;
        }

        .pin-connector:hover {
          fill: rgba(255, 107, 107, 0.3) !important;
          stroke: #FF6B6B !important;
          stroke-width: 1px;
          r: 5px;
        }
      `}</style>
    </div>
  );
});

Canvas.displayName = "Canvas";
export default Canvas;

    