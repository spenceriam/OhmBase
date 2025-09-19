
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
      className="flex items-center p-3 mb-2 rounded-md border border-gray-200 bg-white hover:border-blue-500 hover:shadow-md cursor-grab transition-all duration-200"
      title={`Drag to add ${component.spec.name}`}
    >
      <div className="flex-shrink-0 w-6 h-6 mr-3 flex items-center justify-center">
        <SvgWrapper 
          svgString={component.spec.paletteSvg || component.spec.svg} 
          width={24}
          height={24}
          className="max-w-full max-h-full object-contain"
        />
      </div>
      <span className="text-sm font-medium text-gray-700">{component.spec.name}</span>
    </div>
  );
};

export default function LeftSidebar() {
  const categories = Object.keys(componentLibrary) as ComponentCategory[];

  return (
    <aside className="w-64 col-start-1 row-start-2 border-r border-border p-4 flex flex-col gap-4 bg-card">
      <h2 className="font-headline text-lg font-bold px-2 pt-2 text-foreground">Components</h2>
      <ScrollArea className="flex-grow">
        <Accordion type="multiple" defaultValue={categories} className="w-full">
          {categories.map((category) => (
            <AccordionItem value={category} key={category}>
              <AccordionTrigger className="text-sm font-semibold hover:no-underline capitalize text-foreground">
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
