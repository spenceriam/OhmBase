'use client';

import React, { useState } from 'react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Sparkles, Wand } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AiPromptProps {
  onPromptSubmit: (prompt: string) => Promise<void>;
}

export default function AiPrompt({ onPromptSubmit }: AiPromptProps) {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [enhancedPrompt, setEnhancedPrompt] = useState<string | null>(null);

  const handleEnhancePrompt = () => {
    if (!prompt.trim() || isLoading) {
      alert('Please enter a circuit description first');
      return;
    }

    let enhanced = prompt;

    // Add Arduino if not specified
    if (!enhanced.toLowerCase().includes('arduino')) {
      enhanced = 'Arduino Uno with ' + enhanced;
    }

    // Ensure component specifications
    enhanced = enhanced
      .replace(/\bled\b/gi, 'red LED with 220Ω series resistor')
      .replace(/\bbutton\b/gi, 'push button with 10kΩ pull-down resistor')
      .replace(/\bservo\b/gi, 'servo motor on PWM pin')
      .replace(/pin (\d+)/gi, 'digital pin D$1');

    // Add connection clarity
    if (!enhanced.includes('ground') && !enhanced.includes('GND')) {
      enhanced += ' with proper ground connections';
    }

    // Add power if not specified
    if (!enhanced.includes('power') && !enhanced.includes('battery') && !enhanced.includes('USB')) {
      enhanced += ' powered via USB';
    }

    setPrompt(enhanced);
    setEnhancedPrompt(enhanced);
    
    // Automatically submit after a short delay
    setTimeout(() => {
      handleSubmit(new Event('submit'), enhanced);
    }, 500);
  };
  
  const handleSubmit = async (e: React.FormEvent | Event, submissionPrompt?: string) => {
    e.preventDefault();
    const finalPrompt = submissionPrompt || prompt;
    if (!finalPrompt.trim() || isLoading) return;

    setIsLoading(true);
    await onPromptSubmit(finalPrompt);
    setIsLoading(false);
    setPrompt('');
    setEnhancedPrompt(null);
  };

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 w-full max-w-2xl px-4">
      <div className="relative">
        <Sparkles className={cn("absolute left-3 top-1/2 -translate-y-1/2 size-5 text-muted-foreground transition-colors", isLoading && "text-primary animate-pulse")} />
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe your Arduino circuit..."
            className="pl-10 h-12 bg-background border-border shadow-sm focus:shadow-md focus:ring-1 focus:ring-ring transition-all flex-1"
            disabled={isLoading}
          />
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="h-12 bg-card hover:bg-accent"
            onClick={handleEnhancePrompt}
            disabled={isLoading}
            aria-label="Enhance prompt"
          >
            <Wand className="size-4 mr-2" />
            Enhance
          </Button>
          <Button
            type="submit"
            size="lg"
            className="h-12"
            disabled={isLoading}
          >
            {isLoading ? 'Generating...' : 'Generate'}
          </Button>
        </form>
      </div>
      {enhancedPrompt && (
        <div className="mt-2 p-2 rounded text-sm bg-accent border border-border text-foreground">
          <strong>Enhanced:</strong> {enhancedPrompt}
        </div>
      )}
    </div>
  );
}
