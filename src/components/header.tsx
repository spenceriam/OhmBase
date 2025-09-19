'use client';

import React from 'react';
import { Save, Download, Upload, Bot } from 'lucide-react';
import { Button } from './ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';

interface HeaderProps {
  saveProject: () => void;
  downloadProject: () => void;
  uploadProject: () => void;
  children?: React.ReactNode;
}

export default function Header({ saveProject, downloadProject, uploadProject, children }: HeaderProps) {
  return (
    <header className="col-span-full row-start-1 flex items-center justify-between px-4 border-b border-border z-30 bg-background">
      <div className="flex items-center gap-3">
        {children}
        <Bot className="text-primary size-7" />
        <h1 className="text-xl font-bold font-headline text-foreground">Arduinomatic</h1>
      </div>
      <div className="flex items-center gap-2">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={saveProject} aria-label="Save Project">
                <Save className="size-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Save to Local Storage</p>
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={downloadProject} aria-label="Download Project">
                <Download className="size-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Download as .json</p>
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={uploadProject} aria-label="Upload Project">
                <Upload className="size-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Upload .json file</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </header>
  );
}
