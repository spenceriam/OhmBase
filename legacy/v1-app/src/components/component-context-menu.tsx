'use client';

import React from 'react';
import { X } from 'lucide-react';

export interface ComponentColorMenuState {
  visible: boolean;
  x: number;
  y: number;
  componentId: string | null;
  availableColors?: string[];
}

interface ComponentContextMenuProps {
  menuState: ComponentColorMenuState;
  onSelectColor: (componentId: string, color: string) => void;
  onDeleteComponent: (componentId: string) => void;
  onClose: () => void;
}

const ComponentContextMenu = ({
  menuState,
  onSelectColor,
  onDeleteComponent,
  onClose
}: ComponentContextMenuProps) => {
  if (!menuState.visible || !menuState.componentId) return null;

  const handleColorSelect = (color: string) => {
    onSelectColor(menuState.componentId!, color);
    onClose();
  };

  const handleDelete = () => {
    onDeleteComponent(menuState.componentId!);
    onClose();
  };

  // Color presets for LED components
  const colorPresets = menuState.availableColors || [
    '#DC3545', // Red
    '#28A745', // Green
    '#0066CC', // Blue
    '#FFC107', // Yellow
    '#FFFFFF', // White
    '#FD7E14', // Orange
    '#6F42C1', // Purple
    '#17A2B8'  // Teal
  ];

  return (
    <div
      className="fixed inset-0 z-50"
      onClick={onClose}
    >
      <div
        className="absolute bg-white border border-gray-200 rounded-lg shadow-lg p-4 min-w-48"
        style={{
          left: menuState.x,
          top: menuState.y,
          transform: 'translate(-50%, -100%)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-gray-800">Component Properties</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Color Selection */}
        <div className="mb-3">
          <div className="text-xs text-gray-600 mb-2">LED Color</div>
          <div className="grid grid-cols-4 gap-2">
            {colorPresets.map((color) => (
              <button
                key={color}
                onClick={() => handleColorSelect(color)}
                className="w-8 h-8 rounded-full border-2 border-gray-300 hover:border-gray-400 transition-colors"
                style={{ backgroundColor: color }}
                title={color}
              />
            ))}
          </div>
        </div>

        {/* Delete Option */}
        <button
          onClick={handleDelete}
          className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-md transition-colors"
        >
          Delete Component
        </button>
      </div>
    </div>
  );
};

export default ComponentContextMenu;
