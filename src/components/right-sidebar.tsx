'use client';

import React, { useEffect, useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import type { CanvasComponent } from '@/lib/types';
import { Trash2, Component, RotateCw, X } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';
import { componentLibrary } from '@/lib/component-library';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { SvgWrapper } from './svg-wrapper';
import { cn } from '@/lib/utils';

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
  
  const handleRotate = (angle: number) => {
    if (selectedComponent) {
        setRotation(angle);
        handlePropertyChange('rotation', angle);
    }
  }

  return (
    <aside className={cn(
      `col-start-3 row-start-2 bg-background/80 backdrop-blur-xl border-l border-primary/20 transition-transform duration-300 ease-custom-bezier`,
      selectedComponent ? 'translate-x-0' : 'translate-x-full'
    )}>
      {selectedComponent && spec ? (
        <ScrollArea className="h-full">
          <div className="flex flex-col gap-6 p-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                 <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center bg-card rounded-md p-1 border border-border">
                    <SvgWrapper 
                    svgString={typeof spec.svg === 'function' ? spec.svg({color: selectedComponent.color, value: selectedComponent.value}) : spec.svg} 
                    width={spec.width}
                    height={spec.height}
                    className="max-w-full max-h-full"
                    />
                </div>
                <h2 className="font-headline text-lg font-bold">{spec.name}</h2>
              </div>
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
                  <Input id="comp-x" type="number" step="20" value={x} onChange={handleNumericChange(setX, 'x')} onBlur={() => handleNumericBlur('x', x)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="comp-y">Y</Label>
                  <Input id="comp-y" type="number" step="20" value={y} onChange={handleNumericChange(setY, 'y')} onBlur={() => handleNumericBlur('y', y)} />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Rotation</Label>
                <div className="flex gap-1 mt-1">
                    {[0, 90, 180, 270].map(angle => (
                        <Button
                        key={angle}
                        onClick={() => handleRotate(angle)}
                        variant={rotation === angle ? 'default' : 'outline'}
                        className="flex-1"
                        >
                        {angle}°
                        </Button>
                    ))}
                </div>
              </div>

              {spec.colors && (
                <div className="space-y-2">
                  <Label>Color</Label>
                   <div className="flex gap-2 mt-1">
                        {spec.colors.map(color => (
                            <button
                            key={color}
                            onClick={() => handlePropertyChange('color', color)}
                            className={cn(`w-8 h-8 rounded-full border-2`, selectedComponent.color === color ? 'border-primary' : 'border-border')}
                            style={{backgroundColor: color}}
                            />
                        ))}
                    </div>
                </div>
              )}
              
              {spec.values && (
                <div className="space-y-2">
                  <Label>Value</Label>
                   <div className="flex gap-1 mt-1">
                    {spec.values.map(val => (
                        <Button
                        key={val}
                        onClick={() => handlePropertyChange('value', val)}
                        variant={selectedComponent.value === val ? 'default' : 'outline'}
                        className="flex-1"
                        >
                        {val}
                        </Button>
                    ))}
                    </div>
                </div>
              )}

            </div>
          </div>
        </ScrollArea>
      ) : (
        <div className="col-start-3 row-start-2 flex flex-col items-center justify-center text-center p-4 h-full">
            <Component className="size-12 text-muted-foreground mb-4" />
            <h3 className="font-semibold text-lg">No Component Selected</h3>
            <p className="text-sm text-muted-foreground">Click a component on the canvas to see its properties.</p>
        </div>
      )}
    </aside>
  );
}
