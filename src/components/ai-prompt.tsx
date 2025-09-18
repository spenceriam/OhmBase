'use client';

import React, { useState } from 'react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AiPromptProps {
  onPromptSubmit: (prompt: string) => Promise<void>;
}

export default function AiPrompt({ onPromptSubmit }: AiPromptProps) {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isLoading) return;

    setIsLoading(true);
    await onPromptSubmit(prompt);
    setIsLoading(false);
    setPrompt('');
  };

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 w-full max-w-2xl px-4">
      <form onSubmit={handleSubmit} className="relative">
        <div className="absolute left-3 top-1/2 -translate-y-1/2">
          <Sparkles className={cn("size-5 text-muted-foreground transition-colors", isLoading && "text-primary animate-pulse")} />
        </div>
        <Input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe your Arduino circuit (e.g., 'LED with button on Arduino Uno')"
          className="pl-10 pr-28 h-12 rounded-full bg-[rgba(255,255,255,0.03)] backdrop-blur-lg border border-primary/30 shadow-lg focus:shadow-primary/30 focus:shadow-[0_0_30px_rgba(14,165,233,0.3)] transition-all"
          disabled={isLoading}
        />
        <Button
          type="submit"
          size="sm"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-primary hover:bg-primary/90"
          disabled={isLoading}
        >
          {isLoading ? 'Generating...' : 'Generate'}
        </Button>
      </form>
    </div>
  );
}
