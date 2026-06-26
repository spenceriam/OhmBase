
'use client';

import React from 'react';
import { componentLibrary } from '@/lib/component-library';
import type { LibraryComponent, ComponentCategory } from '@/lib/types';
import { SmartScrollArea } from './ui/smart-scroll-area';
import { SvgWrapper } from './svg-wrapper';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface DraggableComponentProps {
  component: LibraryComponent;
  category: ComponentCategory;
  isCollapsed: boolean;
}

const DraggableComponent = ({ component, category, isCollapsed }: DraggableComponentProps) => {
  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('application/json', JSON.stringify({ id: component.id, category }));
    e.dataTransfer.effectAllowed = 'copy';
  };

  if (isCollapsed) {
    return (
      <div className="relative group flex justify-center">
        <div
          draggable
          onDragStart={handleDragStart}
          className="w-12 h-12 p-2 flex items-center justify-center bg-white hover:bg-gray-50 border border-gray-200 rounded-md transition-all hover:border-blue-500 cursor-grab active:cursor-grabbing"
          title={component.spec.name}
        >
          <SvgWrapper
            svgString={component.spec.paletteSvg || (typeof component.spec.svg === 'string' ? component.spec.svg : component.spec.svg({}))}
            width={28}
            height={28}
          />
        </div>
        <div className="absolute left-full ml-3 px-2 py-1 bg-gray-800 text-white text-xs rounded-md whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 pointer-events-none"
             style={{ top: '50%', transform: 'translateY(-50%)' }}>
          {component.spec.name}
          <div className="absolute right-full top-1/2 transform -translate-y-1/2 w-0 h-0 border-4 border-transparent border-r-gray-800"></div>
        </div>
      </div>
    );
  }

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      className="flex items-center p-2 mb-2 rounded-md border border-gray-200 bg-white hover:border-blue-500 hover:shadow-sm cursor-grab active:cursor-grabbing transition-all duration-200"
      title={`Drag to add ${component.spec.name}`}
    >
      <div className="flex-shrink-0 w-8 h-8 mr-3 flex items-center justify-center">
        <SvgWrapper
          svgString={component.spec.paletteSvg || (typeof component.spec.svg === 'string' ? component.spec.svg : component.spec.svg({}))}
          width={28}
          height={28}
          className="max-w-full max-h-full object-contain"
        />
      </div>
      <span className="text-sm font-medium text-gray-700">{component.spec.name}</span>
    </div>
  );
};


interface LeftSidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function LeftSidebar({ isCollapsed, setIsCollapsed }: LeftSidebarProps) {
  const categories = Object.keys(componentLibrary) as ComponentCategory[];

  return (
    <>
      <style jsx>{`
        .sidebar-transition {
          transition: width 300ms cubic-bezier(0.4, 0, 0.2, 1);
        }
        .group:hover .tooltip {
          animation: fadeIn 200ms ease-in forwards;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-50%) translateX(-5px); }
          to { opacity: 1; transform: translateY(-50%) translateX(0); }
        }
      `}</style>
      <aside 
        className="sidebar-transition overflow-y-auto bg-background border-r"
        style={{ width: isCollapsed ? '81px' : '256px' }}
      >
        <div className="flex items-center justify-between p-3 border-b h-14">
          {!isCollapsed && (
            <h2 className="text-sm font-semibold text-gray-800 tracking-wide">Components</h2>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1.5 hover:bg-black/5 rounded-md transition-colors"
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? <ChevronRight className="size-5 text-gray-600" /> : <ChevronLeft className="size-5 text-gray-600" />}
          </button>
        </div>

        <SmartScrollArea 
          className="h-[calc(100vh-56px)]"
          threshold={30}
          smartScrollbar={true}
          showScrollIndicator={true}
        >
          <div className="p-3">
            {isCollapsed ? (
              <div className="space-y-4">
                {categories.map((category, index) => (
                  <React.Fragment key={category}>
                    {index > 0 && <div className="border-t my-2" />}
                    <div className="space-y-2">
                      {Object.entries(componentLibrary[category]).map(([id, spec]) => (
                        <DraggableComponent key={id} component={{ id, spec, category }} category={category} isCollapsed={true} />
                      ))}
                    </div>
                  </React.Fragment>
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {categories.map((category) => (
                  <details open key={category} className="group">
                    <summary className="cursor-pointer font-semibold text-foreground hover:no-underline capitalize list-none flex items-center justify-between p-2 rounded-md hover:bg-black/5">
                      {category}
                      <svg className="w-4 h-4 transition-transform duration-200 group-open:rotate-90" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                      </svg>
                    </summary>
                    <div className="space-y-2 ml-2 mt-2">
                      {Object.entries(componentLibrary[category]).map(([id, spec]) => (
                        <DraggableComponent key={id} component={{ id, spec, category }} category={category} isCollapsed={false} />
                      ))}
                    </div>
                  </details>
                ))}
              </div>
            )}
          </div>
        </SmartScrollArea>
      </aside>
    </>
  );
}
