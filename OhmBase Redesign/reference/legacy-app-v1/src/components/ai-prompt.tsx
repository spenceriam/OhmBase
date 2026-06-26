
'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Sparkles, ArrowRight, LoaderCircle, Check } from 'lucide-react';
import { Textarea } from './ui/textarea';
import { enhancePrompt as enhancePromptAction } from '@/app/actions';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';

interface AiPromptProps {
  onPromptSubmit: (prompt: string) => Promise<void>;
  showStatus: (message: string, type: 'success' | 'error' | 'info' | 'working' | 'export' | 'import', duration?: number) => void;
  mode: 'create' | 'modify';
}

const wasPromptEnhanced = (original: string, enhanced: string): boolean => {
  const originalLower = original.toLowerCase();
  const enhancedLower = enhanced.toLowerCase();

  // If they are identical, it's not enhanced.
  if (originalLower === enhancedLower) {
    return false;
  }
  
  // If enhanced is shorter, something is wrong, but it's not an enhancement.
  if (enhanced.length < original.length) {
    return false;
  }

  // Check for significant length increase (at least 10% longer)
  if (enhanced.length > original.length * 1.1) {
    return true;
  }

  // Check for addition of new technical terms
  const technicalTerms = ['arduino', 'resistor', 'ohm', 'ω', 'pull-down', 'pull-up', 'battery'];
  for (const term of technicalTerms) {
    if (enhancedLower.includes(term) && !originalLower.includes(term)) {
      return true;
    }
  }

  // Check for addition of pin numbers (e.g., "pin 13", "D2", "A0")
  const pinRegex = /(pin\s+\d+|d\d+|a\d+)/g;
  const originalPins = new Set(originalLower.match(pinRegex));
  const enhancedPins = new Set(enhancedLower.match(pinRegex));
  if (enhancedPins.size > originalPins.size) {
    return true;
  }

  // If none of the above, but it's different, assume enhancement.
  // This catches minor additions the rules above might miss.
  return true;
};

export default function AiPrompt({ onPromptSubmit, showStatus, mode }: AiPromptProps) {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isEnhanced, setIsEnhanced] = useState(false);
  const [showNoEnhancementNeeded, setShowNoEnhancementNeeded] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const typeOut = useCallback((text: string) => {
    let i = 0;
    const typingInterval = 15; // ms per character
    setPrompt('');
  
    const interval = setInterval(() => {
      if (i < text.length) {
        setPrompt(prev => text.substring(0, prev.length + 1));
        i++;
      } else {
        clearInterval(interval);
      }
    }, typingInterval);

    return () => clearInterval(interval);
  }, []);

  const handleEnhancePrompt = async () => {
    const originalPrompt = prompt.trim();
    const input = textareaRef.current;

    if (!originalPrompt || isEnhancing || isGenerating) {
      if (input) {
        input.style.animation = 'shake 0.3s';
        setTimeout(() => { if(input) input.style.animation = '' }, 300);
      }
      return;
    }

    setIsEnhancing(true);
    
    try {
      const result = await enhancePromptAction(originalPrompt);
      if (result.error || !result.enhancedPrompt) {
        showStatus(result.error || 'Enhancement failed to return a valid prompt.', 'error', 5000);
        setIsEnhancing(false);
        return;
      }
      
      const enhancedPrompt = result.enhancedPrompt.trim();

      if (wasPromptEnhanced(originalPrompt, enhancedPrompt)) {
        typeOut(enhancedPrompt);
        setIsEnhanced(true);
      } else {
        setShowNoEnhancementNeeded(true);
        setTimeout(() => setShowNoEnhancementNeeded(false), 3000);
      }

    } catch (error) {
      console.error('Enhancement failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
      showStatus(errorMessage, 'error', 5000);
    } finally {
      setIsEnhancing(false);
    }
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isGenerating || isEnhancing) return;

    setIsGenerating(true);
    await onPromptSubmit(prompt);
    setIsGenerating(false);
    setPrompt('');
    setIsEnhanced(false);
  };
  
  const handlePromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setPrompt(e.target.value);
    setIsEnhanced(false);
  }

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  }, [prompt]);
  
  useEffect(() => {
    if (mode === 'modify') {
      const hintShown = localStorage.getItem('ohmbase_modify_hint_shown');
      if (!hintShown) {
        showStatus('Prompt box moved down. You can now modify your schematic.', 'info', 5000);
        localStorage.setItem('ohmbase_modify_hint_shown', 'true');
      }
    }
  }, [mode, showStatus]);


  return (
    <>
      <style jsx>{`
        .prompt-container {
          transition: all 500ms cubic-bezier(0.4, 0, 0.2, 1);
        }
        .prompt-box {
          background: white;
          border-radius: 0.75rem;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 
                      0 2px 4px -1px rgba(0, 0, 0, 0.06);
          border: 1px solid #e5e7eb;
          transition: box-shadow 0.2s;
        }
        .prompt-box:focus-within {
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 
                      0 4px 6px -2px rgba(0, 0, 0, 0.05);
          border-color: hsl(var(--primary));
        }
        .prompt-input {
          min-height: 52px;
          height: auto;
          overflow-y: hidden;
          background-color: #F8F9FA;
        }
        
        .enhance-button {
          gap: 0.5rem;
        }
        .generate-button {
          background: hsl(var(--primary));
          color: hsl(var(--primary-foreground));
        }
        .generate-button:hover:not(:disabled) {
          background-color: hsl(var(--primary) / 0.9);
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { rotate: 360deg; }
        }
        .animate-spin {
          animation: spin 1s linear infinite;
        }

        @keyframes slideDownAndFadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes slideUpAndFadeOut {
          from { opacity: 1; transform: translateY(0); }
          to { opacity: 0; transform: translateY(-10px); }
        }
        
        .no-enhance-message {
          animation: slideDownAndFadeIn 0.3s ease-out forwards;
        }

        .no-enhance-message.hiding {
          animation: slideUpAndFadeOut 0.3s ease-in forwards;
        }
      `}</style>
      <div className={cn(
        'prompt-container absolute px-4 z-10 w-full max-w-2xl',
        mode === 'create' 
          ? 'top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2' 
          : 'bottom-8 left-1/2 transform -translate-x-1/2'
      )}>
        <div className="prompt-box p-2 relative">
          <form onSubmit={handleSubmit} className="flex flex-col gap-2">
            <Textarea
              ref={textareaRef}
              id="prompt-input"
              value={prompt}
              onChange={handlePromptChange}
              className="flex-1 px-3 py-2 text-foreground placeholder-muted-foreground focus:outline-none bg-transparent prompt-input resize-none border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
              placeholder={mode === 'create' ? "Describe your circuit design here..." : "What would you like to change or add?"}
              disabled={isGenerating || isEnhancing}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.altKey && !e.shiftKey && !e.metaKey && !e.ctrlKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              rows={1}
            />
            <div className="flex justify-between items-center">
              <div className="relative">
                {showNoEnhancementNeeded && (
                  <div className="no-enhance-message absolute bottom-full left-0 mb-2 w-max max-w-xs rounded-md bg-[#10B981] px-3 py-1.5 text-xs font-medium text-white shadow-lg">
                    <Check className="mr-1.5 inline-block size-4" />
                    Your prompt is great and doesn't require enhancement!
                  </div>
                )}
                <Button
                  onClick={handleEnhancePrompt}
                  className="enhance-button"
                  variant="ghost"
                  size="sm"
                  type="button"
                  aria-label="Enhance prompt"
                  disabled={isGenerating || isEnhancing}
                >
                  {isEnhancing ? (
                    <LoaderCircle className="animate-spin" />
                  ) : isEnhanced ? (
                    <Check className="text-green-500" />
                  ) : (
                    <Sparkles className="sparkle-icon text-muted-foreground group-hover:text-purple-600 transition-colors" />
                  )}
                  Enhance
                </Button>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="submit"
                  className="generate-button"
                  size="sm"
                  disabled={isGenerating || isEnhancing || !prompt.trim()}
                  aria-label="Generate schematic"
                >
                  {isGenerating ? (
                    <LoaderCircle className="animate-spin" />
                  ) : (
                    <ArrowRight />
                  )}
                  {mode === 'create' ? 'Generate' : 'Update'}
                </Button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
