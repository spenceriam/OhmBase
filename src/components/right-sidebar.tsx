'use client';

import React, { useEffect, useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import type { CanvasComponent } from '@/lib/types';
import { Trash2, Component } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';

interface RightSidebarProps {
  selectedComponent: CanvasComponent | null;
  onUpdateComponentProperty: (instanceId: string, props: Partial<Omit<CanvasComponent, 'instanceId' | 'id' | 'svg'>>) => void;
  onDeleteComponent: (instanceId: string) => void;
}

export default function RightSidebar({ selectedComponent, onUpdateComponentProperty, onDeleteComponent }: RightSidebarProps) {
  const [name, setName] = useState('');
  const [x, setX] = useState(0);
  const [y, setY] = useState(0);
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (selectedComponent) {
      setName(selectedComponent.name);
      setX(selectedComponent.x);
      setY(selectedComponent.y);
      setWidth(selectedComponent.width || selectedComponent.defaultWidth);
      setHeight(selectedComponent.height || selectedComponent.defaultHeight);
    }
  }, [selectedComponent]);

  const handlePropertyChange = <K extends keyof CanvasComponent>(property: K, value: CanvasComponent[K]) => {
    if (selectedComponent) {
      onUpdateComponentProperty(selectedComponent.instanceId, { [property]: value });
    }
  };
  
  const handleNumericChange = (setter: React.Dispatch<React.SetStateAction<number>>, property: keyof CanvasComponent) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setter(value === '' ? 0 : parseInt(value, 10));
  };
  
  const handleNumericBlur = (property: keyof CanvasComponent, value: number) => {
    if (selectedComponent && !isNaN(value)) {
        handlePropertyChange(property, value);
    }
  };

  if (!selectedComponent) {
    return (
      <aside className="col-start-3 row-start-2 border-l border-border bg-card/20 flex flex-col items-center justify-center text-center p-4">
        <Component className="size-12 text-muted-foreground mb-4" />
        <h3 className="font-semibold text-lg">No Component Selected</h3>
        <p className="text-sm text-muted-foreground">Click a component on the canvas to see its properties.</p>
      </aside>
    );
  }

  return (
    <aside className="col-start-3 row-start-2 border-l border-border bg-card/20 p-4">
      <ScrollArea className="h-full">
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-lg font-bold">Properties</h2>
            <Button
              variant="destructive"
              size="icon"
              onClick={() => onDeleteComponent(selectedComponent.instanceId)}
              aria-label="Delete component"
            >
              <Trash2 className="size-4" />
            </Button>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="comp-name">Name</Label>
              <Input
                id="comp-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={() => handlePropertyChange('name', name)}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="comp-x">X</Label>
                <Input id="comp-x" type="number" value={x} onChange={handleNumericChange(setX, 'x')} onBlur={() => handleNumericBlur('x', x)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="comp-y">Y</Label>
                <Input id="comp-y" type="number" value={y} onChange={handleNumericChange(setY, 'y')} onBlur={() => handleNumericBlur('y', y)} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="comp-width">Width</Label>
                <Input id="comp-width" type="number" value={width} onChange={handleNumericChange(setWidth, 'width')} onBlur={() => handleNumericBlur('width', width)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="comp-height">Height</Label>
                <Input id="comp-height" type="number" value={height} onChange={handleNumericChange(setHeight, 'height')} onBlur={() => handleNumericBlur('height', height)} />
              </div>
            </div>
          </div>
        </div>
      </ScrollArea>
    </aside>
  );
}
