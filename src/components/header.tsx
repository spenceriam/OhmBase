'use client';

import React from 'react';
import { Save, Download, Upload, Bot } from 'lucide-react';
import { Button } from './ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';

interface HeaderProps {
  saveProject: () => void;
  downloadProject: () => void;
  uploadProject: () => void;
}

export default function Header({ saveProject, downloadProject, uploadProject }: HeaderProps) {
  return (
    <header className="col-span-3 row-start-1 flex items-center justify-between px-4 border-b border-border z-10 bg-background">
      <div className="flex items-center gap-3">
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
