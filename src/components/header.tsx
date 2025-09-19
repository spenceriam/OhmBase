
'use client';

import React from 'react';
import { Download, Folder, Bot } from 'lucide-react';
import { Button } from './ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';

interface HeaderProps {
  openProjectModal: () => void;
  downloadProjectAsPNG: () => void;
  children?: React.ReactNode;
}

export default function Header({ openProjectModal, downloadProjectAsPNG, children }: HeaderProps) {
  return (
    <header className="col-span-full row-start-1 flex items-center justify-between px-4 border-b border-borderLight z-30 bg-headerBackground">
      <div className="flex items-center gap-3">
        {children}
        <Bot className="text-primary size-7" />
        <h1 className="text-xl font-bold font-headline text-textPrimary">Arduinomatic</h1>
      </div>
      <div className="flex items-center gap-2">
        <TooltipProvider>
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
        </TooltipProvider>
      </div>
    </header>
  );
}

    