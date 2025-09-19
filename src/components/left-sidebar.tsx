
'use client';

import React from 'react';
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
    <aside className="w-64 border-r overflow-y-auto bg-background">
      <ScrollArea className="h-full">
        <div className="p-4">
        <h2 className="text-sm font-semibold text-gray-700 mb-4 px-2">Components</h2>
          <div className="space-y-2">
            {categories.map((category) => (
              <details open key={category} className="group">
                <summary className="cursor-pointer font-semibold text-foreground hover:no-underline capitalize list-none flex items-center justify-between p-2 rounded-md hover:bg-gray-200/50">
                  {category}
                   <svg className="w-4 h-4 transition-transform duration-200 group-open:rotate-90" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                </summary>
                <div className="space-y-2 ml-2 mt-2">
                    {Object.entries(componentLibrary[category]).map(([id, spec]) => (
                      <DraggableComponent key={id} component={{ id, spec, category }} category={category} />
                    ))}
                </div>
              </details>
            ))}
          </div>
        </div>
      </ScrollArea>
    </aside>
  );
}
