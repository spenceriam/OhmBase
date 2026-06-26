
'use client';

import React, { useEffect, useRef } from 'react';

export interface WireColorMenuState {
  visible: boolean;
  x: number;
  y: number;
  wireId: string | null;
}

interface WireContextMenuProps extends WireColorMenuState {
  onSelectColor: (color: string) => void;
  onDeleteWire?: (wireId: string) => void;
  onClose: () => void;
}

const WIRE_COLORS = {
  'Black': '#000000',
  'Red': '#DC3545',
  'Blue': '#0066CC',
  'Green': '#28A745',
  'Yellow': '#FFC107',
  'Orange': '#FD7E14',
  'Purple': '#6F42C1',
  'Brown': '#795548'
};

export const WireContextMenu: React.FC<WireContextMenuProps> = ({
  visible,
  x,
  y,
  wireId,
  onSelectColor,
  onDeleteWire,
  onClose,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    if (visible) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [visible, onClose]);

  if (!visible) return null;

  // Get canvas boundaries for positioning
  const canvas = document.getElementById('schematic-canvas');
  const menuWidth = 120; // Approximate menu width
  const menuHeight = 200; // Approximate menu height

  let adjustedX = x;
  let adjustedY = y;

  if (canvas) {
    const rect = canvas.getBoundingClientRect();

    // Adjust position to stay within canvas boundaries
    if (x + menuWidth > rect.right) {
      adjustedX = x - menuWidth;
    }
    if (y + menuHeight > rect.bottom) {
      adjustedY = y - menuHeight;
    }
    if (adjustedX < rect.left) {
      adjustedX = rect.left;
    }
    if (adjustedY < rect.top) {
      adjustedY = rect.top;
    }
  }

  return (
    <div
      ref={menuRef}
      className="fixed bg-white border border-gray-200 rounded-md shadow-lg p-1 z-50"
      style={{ top: adjustedY, left: adjustedX }}
    >
      {Object.entries(WIRE_COLORS).map(([name, color]) => (
        <div
          key={name}
          className="flex items-center gap-2 px-3 py-1.5 text-sm cursor-pointer hover:bg-gray-100 rounded-sm"
          onClick={() => onSelectColor(color)}
        >
          <span
            className="w-5 h-1 inline-block rounded-full"
            style={{ backgroundColor: color }}
          ></span>
          <span>{name}</span>
        </div>
      ))}
      
      {/* Wire deletion option */}
      {onDeleteWire && wireId && (
        <>
          <hr className="my-1 border-gray-200" />
          <div
            className="flex items-center gap-2 px-3 py-1.5 text-sm cursor-pointer hover:bg-red-50 rounded-sm text-red-600"
            onClick={() => {
              onDeleteWire(wireId);
              onClose();
            }}
          >
            <span className="w-5 h-1 inline-block">🗑️</span>
            <span>Delete Wire</span>
          </div>
        </>
      )}
    </div>
  );
};
