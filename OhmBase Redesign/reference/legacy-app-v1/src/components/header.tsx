
'use client';

import React from 'react';
import { Download, Folder, Bot, HelpCircle, RotateCcw } from 'lucide-react';
import { Button } from './ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';

interface HeaderProps {
  openProjectModal: () => void;
  downloadProjectAsPNG: () => void;
  onResetCanvas?: () => void;
  children?: React.ReactNode;
}

export default function Header({ openProjectModal, downloadProjectAsPNG, onResetCanvas, children }: HeaderProps) {
  return (
    <header className="h-14 flex items-center justify-between px-4 border-b z-30 bg-background">
      <div className="flex items-center gap-3">
        {children}
        <Bot className="text-primary size-7" />
        <h1 className="text-xl font-bold font-headline text-textPrimary">OhmBase</h1>
      </div>
      <div className="flex-1" />
      <div className="flex items-center gap-2">
        <TooltipProvider>
          {/* Reset Button - positioned to the left of save/export buttons */}
          {onResetCanvas && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={onResetCanvas} aria-label="Clear Canvas">
                  <RotateCcw className="size-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Clear Canvas</p>
              </TooltipContent>
            </Tooltip>
          )}
          
          <Tooltip>
            <TooltipTrigger asChild>
               <Button variant="ghost" size="icon" onClick={downloadProjectAsPNG} aria-label="Export as PNG">
                <Download className="size-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Export as PNG</p>
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={openProjectModal} aria-label="Project Management">
                <Folder className="size-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Project Management</p>
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Help">
                <HelpCircle className="size-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p><strong>Canvas Controls:</strong><br/>
              • Right-click wires to change color<br/>
              • Shift+Right-click for normal browser menu<br/>
              • Hover over wires to see they're interactive</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </header>
  );
}
