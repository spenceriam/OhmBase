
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
import { WireContextMenu, type WireColorMenuState } from '@/components/wire-context-menu';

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
  const [isProjectModalOpen, setIsProjectModalOpen] = React.useState(false);
  const [status, setStatus] = React.useState<StatusState>({ message: '', type: 'info', visible: false });
  const [wireColorMenu, setWireColorMenu] = React.useState<WireColorMenuState>({ visible: false, x: 0, y: 0, wireId: null });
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

  const updateConnection = (wireId: string, props: Partial<Wire>) => {
    setConnections(prev => prev.map(c => c.id === wireId ? { ...c, ...props } : c));
  }
  
  const deleteComponent = (instanceId: string) => {
    setComponents(prev => prev.filter(c => c.instanceId !== instanceId));
    setConnections(prev => prev.filter(c => c.startComponentId !== instanceId && c.endComponentId !== instanceId));
    if(selectedComponentId === instanceId) {
      setSelectedComponentId(null);
    }
  };

  const handleAiPrompt = async (prompt: string) => {
    showStatus('Generating schematic...', 'working', 5000);
    const { schematic, error } = await getAiSchematic(prompt);

    if (error || !schematic) {
        showStatus(error || 'An unknown error occurred.', 'error', 5000);
        return;
    }

    setComponents([]);
    setConnections([]);
    setSelectedComponentId(null);

    // AI gives positions, but we apply a layout algorithm client-side for consistency
    const { components: positionedComponents, connections: positionedConnections } = applyLayout(schematic);
    
    // Animate component rendering
    for (let i = 0; i < positionedComponents.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 50));
        setComponents(prev => [...prev, positionedComponents[i]]);
    }
    
    // Wait for components to render, then set connections
    await new Promise(resolve => setTimeout(resolve, 50));
    setConnections(positionedConnections);

    showStatus('Schematic generated!', 'success');
  };
  
  const applyLayout = (schematic: { components: any[], connections: any[] }) => {
    const positionedComponents: CanvasComponent[] = [];
    const componentMap: { [key: string]: CanvasComponent } = {};
    
    const CENTER_X = 600;
    const CENTER_Y = 400;
    const SPACING = 150;

    const arduino = schematic.components.find(c => c.type.startsWith('boards/'));
    
    if (arduino) {
      const spec = getSpec(arduino.type);
      const arduinoComponent = createComponentObject(arduino, spec);
      arduinoComponent.x = CENTER_X - arduinoComponent.width / 2;
      arduinoComponent.y = CENTER_Y - arduinoComponent.height / 2;
      positionedComponents.push(arduinoComponent);
      componentMap[arduino.id] = arduinoComponent;
    }

    const others = schematic.components.filter(c => !c.type.startsWith('boards/'));
    const inputs = others.filter(c => c.type.startsWith('input/'));
    const outputs = others.filter(c => c.type.startsWith('output/'));
    const passives = others.filter(c => c.type.startsWith('passive/'));
    const power = others.filter(c => c.type.startsWith('power/'));

    // Layout Algorithm
    power.forEach((comp, i) => {
        const spec = getSpec(comp.type);
        const newComp = createComponentObject(comp, spec);
        newComp.x = arduino ? componentMap[arduino.id].x - SPACING - newComp.width : 200;
        newComp.y = CENTER_Y - newComp.height / 2 + (i * (newComp.height + 50));
        positionedComponents.push(newComp);
        componentMap[comp.id] = newComp;
    });

    inputs.forEach((comp, i) => {
        const spec = getSpec(comp.type);
        const newComp = createComponentObject(comp, spec);
        newComp.x = CENTER_X - newComp.width / 2 + (i * (newComp.width + 50));
        newComp.y = arduino ? componentMap[arduino.id].y - SPACING - newComp.height : 150;
        positionedComponents.push(newComp);
        componentMap[comp.id] = newComp;
    });
    
    outputs.forEach((comp, i) => {
        const spec = getSpec(comp.type);
        const newComp = createComponentObject(comp, spec);
        newComp.x = arduino ? componentMap[arduino.id].x + componentMap[arduino.id].width + SPACING : 850;
        newComp.y = CENTER_Y - newComp.height / 2 + (i * (newComp.height + 50));
        positionedComponents.push(newComp);
        componentMap[comp.id] = newComp;
    });

    // Position passives between the components they connect
    passives.forEach(comp => {
      const spec = getSpec(comp.type);
      const newComp = createComponentObject(comp, spec);
      
      const fromConnection = schematic.connections.find(conn => conn.to.componentId === comp.id);
      const toConnection = schematic.connections.find(conn => conn.from.componentId === comp.id);
      
      const fromComp = fromConnection ? componentMap[fromConnection.from.componentId] : null;
      const toComp = toConnection ? componentMap[toConnection.to.componentId] : null;

      if (fromComp && toComp) {
        newComp.x = (fromComp.x + toComp.x) / 2;
        newComp.y = (fromComp.y + toComp.y) / 2;
      } else { // Fallback positioning
        newComp.x = CENTER_X + 100 + (Math.random() - 0.5) * 200;
        newComp.y = CENTER_Y + (Math.random() - 0.5) * 200;
      }
      
      positionedComponents.push(newComp);
      componentMap[comp.id] = newComp;
    });

    const positionedConnections = schematic.connections.map(c => ({
        id: c.id,
        startComponentId: c.from.componentId,
        startPinId: c.from.pin,
        endComponentId: c.to.componentId,
        endPinId: c.to.pin,
        color: c.color,
    }));

    return { components: positionedComponents, connections: positionedConnections };
  }

  const getSpec = (type: string) => {
      const [category, id] = type.split('/');
      return componentLibrary[category as keyof typeof componentLibrary]?.[id] || null;
  }

  const createComponentObject = (compData: any, spec: any): CanvasComponent => {
      return {
          instanceId: compData.id,
          libraryComponentId: compData.type,
          x: compData.position.x,
          y: compData.position.y,
          width: spec?.width || 100,
          height: spec?.height || 100,
          name: spec?.name || 'Unknown',
          rotation: compData.rotation || 0,
          color: compData.properties?.color || spec?.defaultColor,
          value: compData.properties?.value || spec?.defaultValue,
      };
  }

  const backupProject = React.useCallback(() => {
    try {
      const projectJson = JSON.stringify(projectState, null, 2);
      const blob = new Blob([projectJson], { type: 'application/json' });
      const link = document.createElement('a');
      const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
      link.download = `arduinomatic-backup-${timestamp}.json`;
      link.href = URL.createObjectURL(blob);
      link.click();
      URL.revokeObjectURL(link.href);
      showStatus('Project exported', 'export');
      setIsProjectModalOpen(false);
    } catch (e) {
      showStatus('Could not export project.', 'error');
    }
  }, [projectState, showStatus]);

  const restoreProject = React.useCallback((state: any) => {
    if (state && Array.isArray(state.components) && Array.isArray(state.connections)) {
        setComponents(state.components);
        setConnections(state.connections);
        setSelectedComponentId(null);
        showStatus('Project restored', 'import');
        setIsProjectModalOpen(false);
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
  
    // Add a white background to the cloned SVG for export
    const background = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    background.setAttribute('width', '100%');
    background.setAttribute('height', '100%');
    background.setAttribute('fill', '#FFFFFF');
    svgClone.insertBefore(background, svgClone.firstChild);
  
    const svgString = new XMLSerializer().serializeToString(svgClone);
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const svgUrl = URL.createObjectURL(svgBlob);
  
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
  
      // Use a scale factor for higher resolution output
      const scale = 2;
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
  
      // Draw a white background on the canvas
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Scale the context and draw the image
      ctx.scale(scale, scale);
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
  
  const handleFileUpload = React.useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (components.length > 0 && !confirm('Restoring from a file will replace your current schematic. Continue?')) {
        return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
        try {
            const state = JSON.parse(ev.target?.result as string);
            restoreProject(state);
        } catch (err) {
            showStatus('Invalid JSON backup file.', 'error');
        }
    };
    reader.readAsText(file);
    event.target.value = ''; // Reset input for next use
  }, [restoreProject, components.length, showStatus]);

  const handleWireContextMenu = (e: React.MouseEvent, wireId: string) => {
    e.preventDefault();
    setWireColorMenu({ visible: true, x: e.clientX, y: e.clientY, wireId });
  };

  const handleWireColorChange = (color: string) => {
    if (wireColorMenu.wireId) {
      updateConnection(wireColorMenu.wireId, { color });
    }
    setWireColorMenu({ visible: false, x: 0, y: 0, wireId: null });
  };
  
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
    
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const statusIcons: Record<StatusType, string> = {
    success: '✓',
    export: '↓',
    import: '↑',
    info: 'ℹ',
    working: '⚡',
    error: '⚠'
  };

  const statusColors: Record<StatusType, string> = {
    success: '#10B981',
    export: '#6B7280',
    import: '#6B7280',
    info: '#6B7280',
    working: '#3B82F6',
    error: '#EF4444'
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
          max-width: 400px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }

        .status-message.visible {
          animation-name: fadeIn;
        }
        
        .status-message.hidden-anim {
          animation-name: fadeOut;
        }

        #project-modal {
          backdrop-filter: blur(4px);
        }

        #project-modal button:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }
        
        #project-modal button {
          transition: all 0.2s ease;
        }
      `}</style>
      <main className="h-screen w-screen overflow-hidden bg-background font-body text-foreground">
        <div className={cn(
            "h-full w-full grid grid-rows-[60px_1fr] transition-all duration-300 ease-in-out",
            "md:grid-cols-[250px_1fr]",
            "lg:grid-cols-[250px_1fr_300px]"
          )}>
          <Header 
            openProjectModal={() => setIsProjectModalOpen(true)}
            downloadProjectAsPNG={downloadProjectAsPNG}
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
                  status.visible ? 'visible' : 'hidden-anim',
                  !status.visible && 'hidden'
                )}
              >
                 <div className="bg-white border border-gray-200 rounded-lg shadow-sm px-3 py-2 flex items-center gap-2">
                    <span className="status-icon" style={{color: statusColors[status.type]}}>{statusIcons[status.type]}</span>
                    <span className="status-text text-sm text-gray-700">{status.message}</span>
                </div>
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
              onWireContextMenu={handleWireContextMenu}
            />
            <AiPrompt onPromptSubmit={handleAiPrompt} showStatus={showStatus} />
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

        <WireContextMenu
          {...wireColorMenu}
          onSelectColor={handleWireColorChange}
          onClose={() => setWireColorMenu({ ...wireColorMenu, visible: false })}
        />

        {isProjectModalOpen && (
           <div id="project-modal" className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Project Management</h2>
                <button onClick={() => setIsProjectModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                   <X className="size-6" />
                </button>
              </div>
              <div className="space-y-4">
                <button
                  onClick={backupProject}
                  className="w-full p-4 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex-shrink-0">
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                      </svg>
                    </div>
                    <div className="text-left">
                      <h3 className="font-medium text-gray-900">Backup Project</h3>
                      <p className="text-sm text-gray-600">Download current canvas as JSON file</p>
                    </div>
                  </div>
                </button>
                <button
                  onClick={() => document.getElementById('restore-input')?.click()}
                  className="w-full p-4 bg-green-50 hover:bg-green-100 border border-green-200 rounded-lg transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex-shrink-0">
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
                      </svg>
                    </div>
                    <div className="text-left">
                      <h3 className="font-medium text-gray-900">Restore Project</h3>
                      <p className="text-sm text-gray-600">Upload JSON file to restore canvas</p>
                    </div>
                  </div>
                </button>
                <input
                  type="file"
                  id="restore-input"
                  accept=".json,application/json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
