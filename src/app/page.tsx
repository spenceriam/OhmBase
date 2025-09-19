'use client';

import React from 'react';
import Header from '@/components/header';
import LeftSidebar from '@/components/left-sidebar';
import RightSidebar from '@/components/right-sidebar';
import Canvas from '@/components/canvas';
import type { CanvasComponent, LibraryComponent, ProjectState, Wire } from '@/lib/types';
import AiPrompt from '@/components/ai-prompt';
import { getAiSchematic } from '@/app/actions';
import { componentLibrary } from '@/lib/component-library';
import { Button } from '@/components/ui/button';
import { Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import './mobile.css';

type StatusType = 'success' | 'export' | 'import' | 'info' | 'working' | 'error';

interface StatusState {
  message: string;
  type: StatusType;
  visible: boolean;
}

export default function Home() {
  const [components, setComponents] = React.useState<CanvasComponent[]>([]);
  const [connections, setConnections] = React.useState<Wire[]>([]);
  const [selectedComponentId, setSelectedComponentId] = React.useState<string | null>(null);
  const [isLeftSidebarOpen, setIsLeftSidebarOpen] = React.useState(true);
  const [status, setStatus] = React.useState<StatusState>({ message: '', type: 'info', visible: false });
  const svgRef = React.useRef<SVGSVGElement>(null);
  const statusTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);


  const projectState: ProjectState = React.useMemo(() => ({
    components,
    connections,
  }), [components, connections]);

  const selectedComponent = React.useMemo(() => {
    return components.find(c => c.instanceId === selectedComponentId) || null;
  }, [components, selectedComponentId]);
  
  const showStatus = React.useCallback((message: string, type: StatusType = 'info', duration: number = 3000) => {
    if (statusTimeoutRef.current) {
      clearTimeout(statusTimeoutRef.current);
    }
    setStatus({ message, type, visible: true });
    statusTimeoutRef.current = setTimeout(() => {
      setStatus(s => ({ ...s, visible: false }));
    }, duration);
  }, []);

  const addComponent = (libraryComponent: LibraryComponent, position: { x: number, y: number }) => {
    const newComponent: CanvasComponent = {
      instanceId: `${libraryComponent.id}-${Date.now()}`,
      libraryComponentId: `${libraryComponent.category}/${libraryComponent.id}`,
      x: position.x,
      y: position.y,
      width: libraryComponent.spec.width,
      height: libraryComponent.spec.height,
      name: libraryComponent.spec.name,
      color: libraryComponent.spec.defaultColor,
      value: libraryComponent.spec.defaultValue,
      rotation: 0
    };
    setComponents(prev => [...prev, newComponent]);
  };
  
  const updateComponentPosition = (instanceId: string, position: { x: number, y: number }) => {
    setComponents(prev => prev.map(c => c.instanceId === instanceId ? { ...c, ...position } : c));
  };
  
  const updateComponentProperty = (instanceId: string, props: Partial<Omit<CanvasComponent, 'instanceId' | 'libraryComponentId'>>) => {
     setComponents(prev => prev.map(c => c.instanceId === instanceId ? { ...c, ...props } : c));
  }
  
  const deleteComponent = (instanceId: string) => {
    setComponents(prev => prev.filter(c => c.instanceId !== instanceId));
    setConnections(prev => prev.filter(c => c.startComponentId !== instanceId && c.endComponentId !== instanceId));
    if(selectedComponentId === instanceId) {
      setSelectedComponentId(null);
    }
  };

  const handleAiPrompt = async (prompt: string) => {
    showStatus('Generating schematic...', 'working');
    const { schematic, error } = await getAiSchematic(prompt);
    if(error || !schematic) {
      showStatus(error || 'An unknown error occurred.', 'error');
      return;
    }
    
    setComponents([]);
    setConnections([]);
    setSelectedComponentId(null);

    const newComponents: CanvasComponent[] = [];
    
    const boardData = schematic.components.find(c => c.type.startsWith('boards/'));
    if (boardData) {
      const [category, id] = boardData.type.split('/');
      const spec = componentLibrary[category as keyof typeof componentLibrary][id];
      const newBoard: CanvasComponent = {
        instanceId: boardData.id,
        libraryComponentId: boardData.type,
        x: boardData.position.x,
        y: boardData.position.y,
        width: spec.width,
        height: spec.height,
        name: spec.name,
        rotation: boardData.rotation || 0,
        color: boardData.properties?.color,
        value: boardData.properties?.value,
      };
      newComponents.push(newBoard);
      setComponents([newBoard]);
    }

    const otherComponentsData = schematic.components.filter(c => !c.type.startsWith('boards/'));
    for (let i = 0; i < otherComponentsData.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 100));
      const compData = otherComponentsData[i];
      const [category, id] = compData.type.split('/');
      const spec = componentLibrary[category as keyof typeof componentLibrary][id];
      const newComp: CanvasComponent = {
        instanceId: compData.id,
        libraryComponentId: compData.type,
        x: compData.position.x,
        y: compData.position.y,
        width: spec.width,
        height: spec.height,
        name: spec.name,
        rotation: compData.rotation || 0,
        color: compData.properties?.color,
        value: compData.properties?.value,
      };
      newComponents.push(newComp);
      setComponents(prev => [...prev, newComp]);
    }

    await new Promise(resolve => setTimeout(resolve, otherComponentsData.length * 100));
    setConnections(schematic.connections.map(c => ({
      id: c.id,
      startComponentId: c.from.componentId,
      startPinId: c.from.pin,
      endComponentId: c.to.componentId,
      endPinId: c.to.pin,
      color: c.color,
    })));

    showStatus('Schematic generated!', 'success');
    if (!isLeftSidebarOpen) setIsLeftSidebarOpen(false);
  }

  const saveProject = React.useCallback(() => {
    try {
      localStorage.setItem('arduinomatic_project', JSON.stringify(projectState));
      showStatus('Project Saved', 'success');
    } catch (e) {
      showStatus('Could not save project.', 'error');
    }
  }, [projectState, showStatus]);

  const loadProject = React.useCallback((state: any) => {
    if (state && typeof state === 'object') {
        if (Array.isArray(state.components)) {
            setComponents(state.components);
        }
        if (Array.isArray(state.connections)) {
            setConnections(state.connections);
        }
        setSelectedComponentId(null);
    } else {
        showStatus('Invalid project file format.', 'error');
    }
  }, [showStatus]);

  const downloadProjectAsPNG = React.useCallback(() => {
    if (!svgRef.current) {
      showStatus('Cannot find the canvas element.', 'error');
      return;
    }
  
    const svg = svgRef.current;
    const svgClone = svg.cloneNode(true) as SVGSVGElement;
  
    const background = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    background.setAttribute('width', '100%');
    background.setAttribute('height', '100%');
    background.setAttribute('fill', 'white');
    svgClone.insertBefore(background, svgClone.firstChild);
  
    const svgString = new XMLSerializer().serializeToString(svgClone);
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const svgUrl = URL.createObjectURL(svgBlob);
  
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
  
      const scale = 2;
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
  
      ctx.scale(scale, scale);
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
  
      canvas.toBlob((blob) => {
        if (blob) {
          const link = document.createElement('a');
          const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
          link.download = `arduinomatic-schematic-${timestamp}.png`;
          link.href = URL.createObjectURL(blob);
          link.click();
          URL.revokeObjectURL(link.href);
        }
        URL.revokeObjectURL(svgUrl);
        showStatus('Output generated', 'export');
      }, 'image/png');
    };
    img.src = svgUrl;
  }, [showStatus]);

  const uploadProject = React.useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        if (!confirm('Restoring from a file will replace your current schematic. Continue?')) {
          return;
        }
        const reader = new FileReader();
        reader.onload = (ev) => {
          try {
            const state = JSON.parse(ev.target?.result as string);
            loadProject(state);
            showStatus('Project imported and restored', 'import');
          } catch (err) {
            showStatus('Invalid JSON backup file.', 'error');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  }, [loadProject, showStatus]);
  
  React.useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsLeftSidebarOpen(true);
      } else {
        setIsLeftSidebarOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    
    try {
      const savedProject = localStorage.getItem('arduinomatic_project');
      if(savedProject) {
        loadProject(JSON.parse(savedProject));
      }
    } catch (e) {
      // ignore errors on initial load
    }
    
    return () => window.removeEventListener('resize', handleResize);
  }, [loadProject]);

  const statusIcons: Record<StatusType, string> = {
    success: '✓',
    export: '↓',
    import: '↑',
    info: 'ℹ',
    working: '⚡',
    error: '✕'
  };

  return (
    <>
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes fadeOut {
          from { opacity: 1; transform: translateY(0); }
          to { opacity: 0; transform: translateY(-10px); }
        }

        .status-message {
          animation-duration: 0.2s;
          animation-timing-function: ease-out;
        }

        .status-message.visible {
          animation-name: fadeIn;
        }
        
        .status-message.hidden-anim {
          animation-name: fadeOut;
        }
      `}</style>
      <main className="h-screen w-screen overflow-hidden bg-background font-body text-foreground">
        <div className={cn(
            "h-full w-full grid grid-rows-[60px_1fr] transition-all duration-300 ease-in-out",
            "md:grid-cols-[250px_1fr]",
            "lg:grid-cols-[250px_1fr_300px]"
          )}>
          <Header 
            saveProject={saveProject}
            downloadProject={downloadProjectAsPNG}
            uploadProject={uploadProject}
          >
            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setIsLeftSidebarOpen(!isLeftSidebarOpen)}>
              {isLeftSidebarOpen ? <X /> : <Menu />}
            </Button>
          </Header>

          <aside className={cn(
            "z-20 fixed md:static top-[60px] left-0 h-[calc(100vh-60px)] w-64 md:w-auto bg-card border-r-borderLight transition-transform duration-300 ease-in-out",
            "md:col-start-1 md:row-start-2 md:flex",
            isLeftSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
          )}>
             <LeftSidebar />
          </aside>
          
          <div className="col-start-1 md:col-start-2 row-start-2 flex flex-col relative overflow-hidden lg:col-span-1">
            <div className="absolute top-4 left-4 z-30">
              <div 
                className={cn(
                  'status-message',
                  status.visible ? 'visible' : 'hidden-anim'
                )}
                onAnimationEnd={() => !status.visible && document.getElementById('status-message')?.classList.add('hidden')}
                id="status-message"
              >
                 {status.visible && (
                    <div className="bg-white border border-gray-200 rounded-lg shadow-sm px-3 py-2 flex items-center gap-2">
                        <span className="status-icon">{statusIcons[status.type]}</span>
                        <span className="status-text text-sm text-gray-700">{status.message}</span>
                    </div>
                )}
              </div>
            </div>

            <Canvas 
              ref={svgRef}
              components={components}
              connections={connections}
              selectedComponentId={selectedComponentId}
              onAddComponent={addComponent}
              onUpdateComponentPosition={updateComponentPosition}
              onSelectComponent={setSelectedComponentId}
              onDeleteComponent={deleteComponent}
            />
            <AiPrompt onPromptSubmit={handleAiPrompt} />
          </div>

          <div className={cn(
            "fixed lg:static top-[60px] right-0 h-[calc(100vh-60px)] w-full max-w-sm lg:max-w-none z-20",
            "lg:col-start-3 lg:row-start-2 transition-transform duration-300 ease-custom-bezier",
             selectedComponent ? 'translate-x-0' : 'translate-x-full'
          )}>
            <RightSidebar 
              selectedComponent={selectedComponent}
              onUpdateComponentProperty={updateComponentProperty}
              onDeleteComponent={(id) => {
                deleteComponent(id);
                setSelectedComponentId(null);
              }}
            />
          </div>
        </div>
      </main>
    </>
  );
}
