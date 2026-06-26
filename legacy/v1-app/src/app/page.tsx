
'use client';

import React from 'react';
import Header from '@/components/header';
import LeftSidebar from '@/components/left-sidebar';
import Canvas from '@/components/canvas';
import type { CanvasComponent, LibraryComponent, ProjectState, Wire } from '@/lib/types';
import AiPrompt from '@/components/ai-prompt';
import { getAiSchematic } from '@/app/actions';
import { componentLibrary } from '@/lib/component-library';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import './mobile.css';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { WireContextMenu, type WireColorMenuState } from '@/components/wire-context-menu';
import ComponentContextMenu, { type ComponentColorMenuState } from '@/components/component-context-menu';
import ComponentErrorBoundary from '@/components/error-boundary';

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
  const [componentColorMenu, setComponentColorMenu] = React.useState<ComponentColorMenuState>({ visible: false, x: 0, y: 0, componentId: null });
  const svgRef = React.useRef<SVGSVGElement>(null);
  const statusTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = React.useState(false);
  const [showResetConfirmation, setShowResetConfirmation] = React.useState(false);

  // Status helper must be defined before effects that depend on it to avoid TDZ errors
  const showStatus = React.useCallback((message: string, type: StatusType = 'info', duration: number = 3000) => {
    if (statusTimeoutRef.current) {
      clearTimeout(statusTimeoutRef.current);
    }
    setStatus({ message, type, visible: true });
    statusTimeoutRef.current = setTimeout(() => {
      setStatus(s => ({ ...s, visible: false }));
    }, duration);
  }, []);

  React.useEffect(() => {
    try {
      const savedState = localStorage.getItem('ohmbase_sidebar_collapsed');
      if (savedState) {
        setIsSidebarCollapsed(JSON.parse(savedState));
      }
    } catch (error) {
      console.error("Could not load sidebar state from local storage", error);
    }

    // Auto-restore project state on page load
    try {
      const savedProject = localStorage.getItem('ohmbase_project_state');
      if (savedProject) {
        const projectData = JSON.parse(savedProject);
        if (projectData && Array.isArray(projectData.components) && Array.isArray(projectData.connections)) {
          setComponents(projectData.components);
          setConnections(projectData.connections);
          showStatus('Project restored from browser memory', 'info', 3000);
        }
      }
    } catch (error) {
      console.error("Could not restore project state from local storage", error);
    }
  }, [showStatus]);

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

  // Auto-save project state to localStorage (debounced)
  const autoSaveTimeoutRef = React.useRef<NodeJS.Timeout>();
  React.useEffect(() => {
    // Clear existing timeout
    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
    }

    // Only auto-save if we have components or connections
    if (components.length > 0 || connections.length > 0) {
      autoSaveTimeoutRef.current = setTimeout(() => {
        try {
          localStorage.setItem('ohmbase_project_state', JSON.stringify(projectState));
        } catch (error) {
          console.error("Could not auto-save project state to local storage", error);
        }
      }, 1000); // 1 second debounce
    }

    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    };
  }, [projectState, components.length, connections.length]);

  
  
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

  const addWire = (wireData: Omit<Wire, 'id'>) => {
    const newWire: Wire = {
      ...wireData,
      id: `wire-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    };
    setConnections(prev => [...prev, newWire]);
  }
  
  const deleteComponent = (instanceId: string) => {
    setComponents(prev => prev.filter(c => c.instanceId !== instanceId));
    setConnections(prev => prev.filter(c => c.startComponentId !== instanceId && c.endComponentId !== instanceId));
    if(selectedComponentId === instanceId) {
      setSelectedComponentId(null);
    }
  };

  const deleteWire = (wireId: string) => {
    setConnections(prev => prev.filter(c => c.id !== wireId));
    showStatus('Wire disconnected', 'info', 2000);
  };

  // Keyboard event handling for Delete key (placed after deleteComponent definition)
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Delete key functionality
      if (e.key === 'Delete' || e.key === 'Backspace') {
        // Only delete if a component is selected and we're not in an input field
        if (selectedComponentId && 
            !(e.target instanceof HTMLInputElement) && 
            !(e.target instanceof HTMLTextAreaElement) &&
            !((e.target as Element)?.getAttribute('contenteditable') === 'true')) {
          e.preventDefault();
          deleteComponent(selectedComponentId);
          showStatus('Component deleted', 'info', 2000);
        }
      }
      
      // Escape key to deselect
      if (e.key === 'Escape') {
        setSelectedComponentId(null);
        setComponentColorMenu(prev => ({ ...prev, visible: false }));
        setWireColorMenu(prev => ({ ...prev, visible: false }));
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedComponentId, deleteComponent, showStatus]);

  const clearCanvas = React.useCallback(() => {
    // Clear all canvas state
    setComponents([]);
    setConnections([]);
    setSelectedComponentId(null);
    setComponentColorMenu({ visible: false, x: 0, y: 0, componentId: null });
    setWireColorMenu({ visible: false, x: 0, y: 0, wireId: null });
    
    // Clear localStorage project state
    try {
      localStorage.removeItem('ohmbase_project_state');
    } catch (error) {
      console.error("Could not clear project state from local storage", error);
    }
    
    showStatus('Canvas cleared', 'success', 3000);
    setShowResetConfirmation(false);
  }, [showStatus]);

  const handleResetClick = React.useCallback(() => {
    // Show confirmation dialog if there are components or connections
    if (components.length > 0 || connections.length > 0) {
      setShowResetConfirmation(true);
    } else {
      // Nothing to clear, just show message
      showStatus('Canvas is already empty', 'info', 2000);
    }
  }, [components.length, connections.length, showStatus]);

  const handleAiPrompt = async (prompt: string) => {
    showStatus('Thinking...', 'working', 5000);
    const hasComponents = components.length > 0;
    
    const currentSchematic = hasComponents ? {
        components: components.map(({ instanceId, libraryComponentId, rotation, color, value }) => ({
            id: instanceId,
            type: libraryComponentId,
            rotation: rotation || 0,
            properties: { color, value }
        })),
        connections: connections.map(({ id, startComponentId, startPinId, endComponentId, endPinId, color }) => ({
            id,
            from: { componentId: startComponentId, pin: startPinId },
            to: { componentId: endComponentId, pin: endPinId },
            color
        }))
    } : undefined;

    const { schematic, error } = await getAiSchematic(prompt, currentSchematic);

    if (error || !schematic) {
        showStatus(error || 'An unknown error occurred.', 'error', 5000);
        return;
    }
    
    const { components: positionedComponents, connections: positionedConnections } = applyLayout(schematic);
    
    console.log('[DEBUG] Final components after layout:', positionedComponents);
    setComponents(positionedComponents);
    setConnections(positionedConnections);
    setSelectedComponentId(null);
    
    showStatus(hasComponents ? 'Schematic updated!' : 'Schematic generated!', 'success');
  };
  
  const calculateSmartLayout = (componentsToLayout: CanvasComponent[]) => {
      const CANVAS_WIDTH = 1400;
      const CANVAS_HEIGHT = 800;
      const MARGIN = 100;
  
      const groups: Record<string, CanvasComponent[]> = {
          power: [],
          boards: [],
          input: [],
          passive: [],
          output: [],
          other: []
      };
  
      componentsToLayout.forEach(comp => {
          if (!comp.libraryComponentId) {
              groups.other.push(comp);
              return;
          }
          const category = comp.libraryComponentId.split('/')[0] as keyof typeof componentLibrary;
          if (groups[category]) {
              groups[category].push(comp);
          } else {
              groups.other.push(comp);
          }
      });
  
      const zones = {
          power: { x: 200, width: 200 },
          boards: { x: 500, width: 250 },
          input: { x: 800, width: 150 },
          passive: { x: 800, width: 150 },
          output: { x: 1100, width: 250 }
      };
  
      const positionedComponents: CanvasComponent[] = [];
  
      groups.power.forEach((comp, i) => {
          comp.x = zones.power.x;
          comp.y = CANVAS_HEIGHT / 2 + (i - (groups.power.length -1) / 2) * 120;
          positionedComponents.push(comp);
      });
  
      groups.boards.forEach((comp, i) => {
          comp.x = zones.boards.x;
          comp.y = CANVAS_HEIGHT / 2 + (i - (groups.boards.length - 1) / 2) * 350;
          positionedComponents.push(comp);
      });
  
      groups.input.forEach((comp, i) => {
          const cols = Math.ceil(Math.sqrt(groups.input.length));
          const col = i % cols;
          const row = Math.floor(i / cols);
          comp.x = zones.input.x + (col * 80);
          comp.y = 200 + (row * 100);
          positionedComponents.push(comp);
      });
  
      groups.passive.forEach((comp, i) => {
          const spacing = Math.min(100, (CANVAS_HEIGHT - 200) / (groups.passive.length + 1));
          comp.x = zones.passive.x;
          comp.y = MARGIN + spacing * (i + 1);
          positionedComponents.push(comp);
      });
  
      groups.output.forEach((comp, i) => {
          const cols = Math.ceil(groups.output.length / 4);
          const col = Math.floor(i / 4);
          const row = i % 4;
          comp.x = zones.output.x + (col * 100);
          comp.y = 200 + (row * 150);
          positionedComponents.push(comp);
      });

      groups.other.forEach((comp, i) => {
          comp.x = CANVAS_WIDTH - MARGIN;
          comp.y = CANVAS_HEIGHT / 2 + (i * 100);
          positionedComponents.push(comp);
      });
  
      return positionedComponents;
  };
  
  const applyLayout = (schematic: { components: any[], connections: any[] }) => {
    const initialComponents: CanvasComponent[] = [];
    
    schematic.components.forEach(compData => {
        const specData = getSpec(compData.type);
        if (specData) {
            const newComp = createComponentObject(compData, specData.spec, specData.type);
            initialComponents.push(newComp);
        } else {
            console.error(`Component spec not found for type: ${compData.type}. Component ${compData.id} will not be rendered.`);
        }
    });

    const positionedComponents = calculateSmartLayout(initialComponents);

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

  const getSpec = (type: string): { spec: any; type: string } | null => {
      if (!type) return null;
      const [category, id] = type.split('/');
      
      // Direct lookup with category/id
      if (id && componentLibrary[category as keyof typeof componentLibrary]?.[id]) {
        return { spec: componentLibrary[category as keyof typeof componentLibrary][id], type };
      }
      
      // Fallback search if no category is provided
      for (const cat of Object.keys(componentLibrary)) {
        if (componentLibrary[cat as keyof typeof componentLibrary][type]) {
          const fullType = `${cat}/${type}`;
          return { spec: componentLibrary[cat as keyof typeof componentLibrary][type], type: fullType };
        }
      }
      
      console.warn(`[WARN] getSpec: Component spec not found for type: ${type}`);
      return null;
  }

  const createComponentObject = (compData: any, spec: any, fullType: string): CanvasComponent => {
    if (!compData) {
      console.error("createComponentObject received undefined compData");
      const fallbackId = `comp_${Date.now()}`;
      return {
          instanceId: fallbackId,
          libraryComponentId: 'unknown/unknown',
          x: 0, y: 0, width: 50, height: 50,
          name: 'Unknown',
          rotation: 0,
      };
    }
      
    const safeComponent = {
        instanceId: compData.id || `comp_${Date.now()}`,
        libraryComponentId: fullType || 'unknown/unknown',
        x: compData.position?.x || 0,
        y: compData.position?.y || 0,
        width: spec?.width || 100,
        height: spec?.height || 100,
        name: spec?.name || 'Unknown',
        rotation: compData.rotation || 0,
        color: compData.properties?.color || spec?.defaultColor,
        value: compData.properties?.value || spec?.defaultValue,
    };
    
    console.log('[DEBUG] Created Component Object:', safeComponent);
    return safeComponent;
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

  const handleComponentContextMenu = (e: React.MouseEvent, componentId: string) => {
    e.preventDefault();
    const component = components.find(c => c.instanceId === componentId);
    if (!component) return;

    const [category, id] = component.libraryComponentId.split('/');
    const spec = componentLibrary[category as keyof typeof componentLibrary]?.[id];
    const availableColors = spec?.colors || [];

    setComponentColorMenu({
      visible: true,
      x: e.clientX,
      y: e.clientY,
      componentId,
      availableColors
    });
  };

  const handleComponentColorChange = (componentId: string, color: string) => {
    setComponents(prev => prev.map(c =>
      c.instanceId === componentId ? { ...c, color } : c
    ));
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
          onResetCanvas={handleResetClick}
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
            <ComponentErrorBoundary>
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
                onAddWire={addWire}
                onDeleteWire={deleteWire}
                onComponentContextMenu={handleComponentContextMenu}
              />
            </ComponentErrorBoundary>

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
          onDeleteWire={deleteWire}
          onClose={() => setWireColorMenu({ ...wireColorMenu, visible: false })}
        />

        <ComponentContextMenu
          menuState={componentColorMenu}
          onSelectColor={handleComponentColorChange}
          onDeleteComponent={deleteComponent}
          onClose={() => setComponentColorMenu({ ...componentColorMenu, visible: false })}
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

        {/* Reset Confirmation Dialog */}
        <AlertDialog open={showResetConfirmation} onOpenChange={setShowResetConfirmation}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Clear Canvas</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete all components and wires from the canvas. 
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction 
                onClick={clearCanvas}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                Clear Canvas
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </>
  );
}
