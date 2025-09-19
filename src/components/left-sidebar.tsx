'use client';

import React from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { componentLibrary } from '@/lib/component-library';
import type { LibraryComponent, ComponentCategory } from '@/lib/types';
import { ScrollArea } from './ui/scroll-area';
import { SvgWrapper } from './svg-wrapper';

const DraggableComponent = ({ component, category }: { component: LibraryComponent, category: ComponentCategory }) => {
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    e.dataTransfer.setData('application/json', JSON.stringify({id: component.id, category}));
    e.dataTransfer.effectAllowed = 'copy';
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      className="flex items-center gap-4 p-2 rounded-md border border-transparent hover:border-primary hover:bg-secondary cursor-grab transition-all duration-200 ease-custom-bezier"
      title={`Drag to add ${component.spec.name}`}
    >
      <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center bg-background rounded-md p-1 border">
        <SvgWrapper 
          svgString={typeof component.spec.svg === 'function' ? component.spec.svg({}) : component.spec.svg} 
          width={component.spec.width}
          height={component.spec.height}
          className="max-w-full max-h-full"
        />
      </div>
      <span className="text-sm font-medium">{component.spec.name}</span>
    </div>
  );
};

export default function LeftSidebar() {
  const categories = Object.keys(componentLibrary) as ComponentCategory[];

  return (
    <aside className="col-start-1 row-start-2 border-r border-border p-2 flex flex-col gap-4">
      <h2 className="font-headline text-lg font-bold px-2 pt-2">Components</h2>
      <ScrollArea className="flex-grow">
        <Accordion type="multiple" defaultValue={categories} className="w-full">
          {categories.map((category) => (
            <AccordionItem value={category} key={category}>
              <AccordionTrigger className="text-sm font-semibold hover:no-underline capitalize">
                {category}
              </AccordionTrigger>
              <AccordionContent>
                <div className="flex flex-col gap-2 pr-2">
                  {Object.entries(componentLibrary[category]).map(([id, spec]) => (
                    <DraggableComponent key={id} component={{ id, spec, category }} category={category} />
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </ScrollArea>
    </aside>
  );
}
