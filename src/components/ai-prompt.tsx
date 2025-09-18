'use client';

import React, { useState } from 'react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Sparkles } from 'lucide-react';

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
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-full max-w-2xl px-4">
      <form onSubmit={handleSubmit} className="relative">
        <Sparkles className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
        <Input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe your Arduino project... e.g., 'a blinking LED connected to pin 13'"
          className="pl-10 pr-24 h-12 rounded-full bg-card border-2 border-primary/20 focus:border-primary transition-colors"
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
