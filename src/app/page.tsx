
'use client';

import React from 'react';
import Header from '@/components/header';
import LeftSidebar from '@/components/left-sidebar';
import Canvas from '@/components/canvas';
import type { CanvasComponent, LibraryComponent, ProjectState, Wire } from '@/lib/types';
import AiPrompt from '@/components/ai-prompt';
import { getAiSchematic, modifyAiSchematic } from '@/app/actions';
import { componentLibrary } from '@/lib/component-library';
import { X } from 'lucide-react';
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
  const [isProjectModalOpen, setIsProjectModalOpen] = React.useState(false);
  const [status, setStatus] = React.useState<StatusState>({ message: '', type: 'info', visible: false });
  const [wireColorMenu, setWireColorMenu] = React.useState<WireColorMenuState>({ visible: false, x: 0, y: 0, wireId: null });
  const svgRef = React.useRef<SVGSVGElement>(null);
  const statusTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = React.useState(false);

  React.useEffect(() => {
    try {
      const savedState = localStorage.getItem('ohmbase_sidebar_collapsed');
      if (savedState) {
        setIsSidebarCollapsed(JSON.parse(savedState));
      }
    } catch (error) {
      console.error("Could not load sidebar state from local storage", error);
    }
  }, []);

  React.useEffect(() => {
    try {
      localStorage.setItem('ohmbase_sidebar_collapsed', JSON.stringify(isSidebarCollapsed));
    } catch (error) {
      console.error("Could not save sidebar state to local storage", error);
    }
  }, [isSidebarCollapsed]);

  const projectState: ProjectState = React.useMemo(() => ({
    components,
    connections,
  }), [components, connections]);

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
    console.log('[DEBUG] Adding Component:', newComponent);
    setComponents(prev => [...prev, newComponent]);
  };
  
  const updateComponentPosition = (instanceId: string, position: { x: number, y: number }) => {
    setComponents(prev => prev.map(c => {
      if (c.instanceId === instanceId) {
        console.log(`[DEBUG] Updating position for ${instanceId}:`, position);
        return { ...c, ...position };
      }
      return c;
    }));
  };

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

  const applyModifications = (modifications: any) => {
    modifications.operations.forEach((op: any) => {
      switch (op.type) {
        case 'add': {
          const spec = getSpec(op.component.type);
          if (spec) {
            const newComp = createComponentObject(op.component, spec);
            console.log('[DEBUG] AI MOD: ADD', newComp);
            setComponents(prev => [...prev, newComp]);
          }
          break;
        }
        case 'remove': {
          console.log('[DEBUG] AI MOD: REMOVE', op.componentId);
          setComponents(prev => prev.filter(c => c.instanceId !== op.componentId));
          setConnections(prev => prev.filter(c => c.startComponentId !== op.componentId && c.endComponentId !== op.componentId));
          break;
        }
        case 'update': {
          console.log('[DEBUG] AI MOD: UPDATE', op.componentId, op.properties);
          setComponents(prev => prev.map(c => c.instanceId === op.componentId ? { ...c, ...op.properties } : c));
          break;
        }
        case 'connect': {
           const newConnection = {
            id: op.connection.id,
            startComponentId: op.connection.from.componentId,
            startPinId: op.connection.from.pin,
            endComponentId: op.connection.to.componentId,
            endPinId: op.connection.to.pin,
            color: op.connection.color,
          };
          console.log('[DEBUG] AI MOD: CONNECT', newConnection);
          setConnections(prev => [...prev, newConnection]);
          break;
        }
        case 'disconnect': {
          console.log('[DEBUG] AI MOD: DISCONNECT', op.connectionId);
          setConnections(prev => prev.filter(c => c.id !== op.connectionId));
          break;
        }
      }
    });
  };

  const handleAiPrompt = async (prompt: string) => {
    showStatus('Thinking...', 'working', 5000);
    const hasComponents = components.length > 0;

    if (hasComponents) {
      // Modify mode
      const input = {
        prompt,
        components: components.map(c => ({
          id: c.instanceId,
          type: c.libraryComponentId,
          position: { x: c.x, y: c.y },
          rotation: c.rotation || 0,
          properties: { value: c.value, color: c.color }
        })),
        connections: connections.map(c => ({
          id: c.id,
          from: { componentId: c.startComponentId, pin: c.startPinId },
          to: { componentId: c.endComponentId, pin: c.endPinId },
          color: c.color
        })),
      };
      const { modifications, error } = await modifyAiSchematic(input);
      if (error || !modifications) {
        showStatus(error || 'An unknown error occurred during modification.', 'error', 5000);
        return;
      }
      applyModifications(modifications);
      showStatus('Schematic updated!', 'success');

    } else {
      // Create mode
      const { schematic, error } = await getAiSchematic(prompt);
      if (error || !schematic) {
          showStatus(error || 'An unknown error occurred.', 'error', 5000);
          return;
      }
      setComponents([]);
      setConnections([]);
      setSelectedComponentId(null);
      const { components: positionedComponents, connections: positionedConnections } = applyLayout(schematic);
      console.log('[DEBUG] Final components after layout:', positionedComponents);
      setComponents(positionedComponents);
      setConnections(positionedConnections);
      showStatus('Schematic generated!', 'success');
    }
  };
  
  const intelligentLayout = (componentsToLayout: any[]) => {
    console.log('[DEBUG] Running intelligent layout for:', componentsToLayout);
    const groups: {
        power: any[],
        boards: any[],
        input: any[],
        processing: any[],
        output: any[],
        other: any[],
    } = {
        power: [],
        boards: [],
        input: [],
        processing: [],
        output: [],
        other: []
    };

    componentsToLayout.forEach(comp => {
        const type = comp.libraryComponentId;
        if (type.includes('power') || type.includes('battery')) {
            groups.power.push(comp);
        } else if (type.includes('arduino')) {
            groups.boards.push(comp);
        } else if (type.includes('input') || type.includes('button') || type.includes('potentiometer')) {
            groups.input.push(comp);
        } else if (type.includes('passive') || type.includes('resistor')) {
            groups.processing.push(comp);
        } else if (type.includes('output') || type.includes('led')) {
            groups.output.push(comp);
        } else {
            groups.other.push(comp);
        }
    });

    let currentX = 200;
    const centerY = 400;
    const verticalSpacing = 150;
    const horizontalSpacing = 250;

    const positionGroup = (group: any[], x: number) => {
        const groupHeight = (group.length - 1) * verticalSpacing;
        const startY = centerY - groupHeight / 2;
        group.forEach((comp, i) => {
            comp.x = x;
            comp.y = startY + (i * verticalSpacing);
            console.log(`[DEBUG] Positioning ${comp.instanceId} at {x: ${comp.x}, y: ${comp.y}}`);
        });
    };

    if (groups.power.length > 0) {
        positionGroup(groups.power, currentX);
        currentX += horizontalSpacing;
    }

    if (groups.boards.length > 0) {
        positionGroup(groups.boards, currentX);

        if (groups.input.length > 0) {
            const inputGroupWidth = (groups.input.length - 1) * 120;
            const startX = currentX - inputGroupWidth / 2;
            groups.input.forEach((comp, i) => {
                comp.x = startX + (i * 120);
                comp.y = centerY - 200;
                 console.log(`[DEBUG] Positioning ${comp.instanceId} at {x: ${comp.x}, y: ${comp.y}}`);
            });
        }
        currentX += horizontalSpacing + 50;
    }

    if (groups.processing.length > 0) {
        positionGroup(groups.processing, currentX);
        currentX += horizontalSpacing - 50;
    }

    if (groups.output.length > 0) {
        positionGroup(groups.output, currentX);
        currentX += horizontalSpacing;
    }
    
    if (groups.other.length > 0) {
        positionGroup(groups.other, currentX);
    }

    return componentsToLayout;
  };
  
  const applyLayout = (schematic: { components: any[], connections: any[] }) => {
    const initialComponents: CanvasComponent[] = [];
    
    schematic.components.forEach(compData => {
        const spec = getSpec(compData.type);
        if (spec) {
            const newComp = createComponentObject(compData, spec);
            initialComponents.push(newComp);
        }
    });

    const positionedComponents = intelligentLayout(initialComponents);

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
      const component = {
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
      console.log('[DEBUG] Created Component Object:', component);
      return component;
  }

  const backupProject = React.useCallback(() => {
    try {
      const projectJson = JSON.stringify(projectState, null, 2);
      const blob = new Blob([projectJson], { type: 'application/json' });
      const link = document.createElement('a');
      const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
      link.download = `ohmbase-backup-${timestamp}.json`;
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
  
      const scale = 2;
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
  
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0);
  
      canvas.toBlob((blob) => {
        if (blob) {
          const link = document.createElement('a');
          const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
          link.download = `ohmbase-schematic-${timestamp}.png`;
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
    event.target.value = ''; 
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

  const promptMode = components.length > 0 ? 'modify' : 'create';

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
      <div className="h-screen w-screen overflow-hidden bg-background font-body text-foreground flex flex-col">
        <Header 
          openProjectModal={() => setIsProjectModalOpen(true)}
          downloadProjectAsPNG={downloadProjectAsPNG}
        />
        
        <div className="flex-1 flex overflow-hidden">
          <LeftSidebar 
            isCollapsed={isSidebarCollapsed} 
            setIsCollapsed={setIsSidebarCollapsed} 
          />
          
          <main className="flex-1 flex flex-col bg-white relative">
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

            <AiPrompt 
              onPromptSubmit={handleAiPrompt} 
              showStatus={showStatus}
              mode={promptMode} 
            />

          </main>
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
      </div>
    </>
  );
}
