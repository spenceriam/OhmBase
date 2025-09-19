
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
  onSelectColor,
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

  return (
    <div
      ref={menuRef}
      className="fixed bg-white border border-gray-200 rounded-md shadow-lg p-1 z-50"
      style={{ top: y, left: x }}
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
    </div>
  );
};
