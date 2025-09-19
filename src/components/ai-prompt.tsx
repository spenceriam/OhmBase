
'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Sparkles, ArrowRight, LoaderCircle, Check } from 'lucide-react';
import { Textarea } from './ui/textarea';
import { enhancePrompt as enhancePromptAction } from '@/app/actions';
import { Button } from './ui/button';

interface AiPromptProps {
  onPromptSubmit: (prompt: string) => Promise<void>;
  showStatus: (message: string, type: 'success' | 'error' | 'info' | 'working' | 'export' | 'import', duration?: number) => void;
}

export default function AiPrompt({ onPromptSubmit, showStatus }: AiPromptProps) {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isEnhanced, setIsEnhanced] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);


  const typeOut = useCallback((text: string) => {
    let i = 0;
    setPrompt('');
  
    const interval = setInterval(() => {
      if (i < text.length) {
        setPrompt(text.substring(0, i + 1));
        i++;
      } else {
        clearInterval(interval);
      }
    }, 20);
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
      
      typeOut(result.enhancedPrompt);
      setIsEnhanced(true);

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

  return (
    <>
      <style jsx>{`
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
          overflow-y: hidden; /* Hide scrollbar, rely on auto-sizing */
          background-color: #F8F9FA; /* Slightly darker white */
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
      `}</style>
      <div className="prompt-box p-2">
        <form onSubmit={handleSubmit} className="flex flex-col gap-2">
          <Textarea
            ref={textareaRef}
            id="prompt-input"
            value={prompt}
            onChange={handlePromptChange}
            className="flex-1 px-3 py-2 text-foreground placeholder-muted-foreground focus:outline-none bg-transparent prompt-input resize-none border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
            placeholder="Describe your circuit design here..."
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
                Generate
              </Button>
            </div>
          </div>
        </form>
      </div>
    </>
  );
}
