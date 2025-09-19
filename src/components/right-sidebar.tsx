'use client';

import React, { useEffect, useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import type { CanvasComponent } from '@/lib/types';
import { Trash2, Component, RotateCw } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';
import { componentLibrary } from '@/lib/component-library';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

interface RightSidebarProps {
  selectedComponent: CanvasComponent | null;
  onUpdateComponentProperty: (instanceId: string, props: Partial<Omit<CanvasComponent, 'instanceId' | 'libraryComponentId'>>) => void;
  onDeleteComponent: (instanceId: string) => void;
}

export default function RightSidebar({ selectedComponent, onUpdateComponentProperty, onDeleteComponent }: RightSidebarProps) {
  const [name, setName] = useState('');
  const [x, setX] = useState(0);
  const [y, setY] = useState(0);
  const [rotation, setRotation] = useState(0);

  const spec = React.useMemo(() => {
    if (!selectedComponent) return null;
    const [category, id] = selectedComponent.libraryComponentId.split('/');
    return componentLibrary[category as keyof typeof componentLibrary]?.[id];
  }, [selectedComponent]);


  useEffect(() => {
    if (selectedComponent) {
      setName(selectedComponent.name);
      setX(selectedComponent.x);
      setY(selectedComponent.y);
      setRotation(selectedComponent.rotation || 0);
    }
  }, [selectedComponent]);

  const handlePropertyChange = <K extends keyof CanvasComponent>(property: K, value: CanvasComponent[K]) => {
    if (selectedComponent) {
      onUpdateComponentProperty(selectedComponent.instanceId, { [property]: value });
    }
  };
  
  const handleNumericChange = (setter: React.Dispatch<React.SetStateAction<number>>, property: keyof CanvasComponent) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const parsedValue = value === '' ? 0 : parseInt(value, 10);
    setter(isNaN(parsedValue) ? 0 : parsedValue);
  };
  
  const handleNumericBlur = (property: keyof CanvasComponent, value: number) => {
    if (selectedComponent && !isNaN(value)) {
        handlePropertyChange(property, value);
    }
  };
  
  const handleRotate = () => {
    if (selectedComponent) {
        const currentRotation = selectedComponent.rotation || 0;
        const newRotation = (currentRotation + 90) % 360;
        setRotation(newRotation);
        handlePropertyChange('rotation', newRotation);
    }
  }

  if (!selectedComponent || !spec) {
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
            <div className='flex items-center gap-2'>
                <Button variant="outline" size="icon" onClick={handleRotate} aria-label="Rotate component">
                    <RotateCw className="size-4" />
                </Button>
                <Button
                  variant="destructive"
                  size="icon"
                  onClick={() => onDeleteComponent(selectedComponent.instanceId)}
                  aria-label="Delete component"
                >
                  <Trash2 className="size-4" />
                </Button>
            </div>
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

            <div className="space-y-2">
              <Label htmlFor="comp-rotation">Rotation</Label>
              <Input id="comp-rotation" type="number" step={90} value={rotation} onChange={handleNumericChange(setRotation, 'rotation')} onBlur={() => handleNumericBlur('rotation', rotation)} />
            </div>

            {spec.colors && (
              <div className="space-y-2">
                <Label>Color</Label>
                <Select value={selectedComponent.color} onValueChange={(val) => handlePropertyChange('color', val)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select color" />
                  </SelectTrigger>
                  <SelectContent>
                    {spec.colors.map(color => <SelectItem key={color} value={color}>{color}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            )}
            
            {spec.values && (
              <div className="space-y-2">
                <Label>Value</Label>
                <Select value={selectedComponent.value} onValueChange={(val) => handlePropertyChange('value', val)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select value" />
                  </SelectTrigger>
                  <SelectContent>
                    {spec.values.map(value => <SelectItem key={value} value={value}>{value}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            )}

          </div>
        </div>
      </ScrollArea>
    </aside>
  );
}
