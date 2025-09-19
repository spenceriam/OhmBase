
'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Sparkles, ArrowRight, LoaderCircle, Check } from 'lucide-react';
import { Textarea } from './ui/textarea';
import { enhancePrompt as enhancePromptAction } from '@/app/actions';
import { cn } from '@/lib/utils';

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
    // Ensure the prompt starts empty for the animation.
    setPrompt('');
  
    const interval = setInterval(() => {
      if (i < text.length) {
        setPrompt(prev => prev + text.charAt(i));
        i++;
      } else {
        clearInterval(interval);
      }
    }, 20);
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
        setIsEnhancing(false); // Reset on failure
        return;
      }
      
      // Start typing out the new prompt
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

  // Effect to auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto'; // Reset height to shrink if needed
      const scrollHeight = textarea.scrollHeight;
      // Cap the height to a max of e.g., 300px, then it will scroll
      textarea.style.height = `${Math.min(scrollHeight, 300)}px`;
    }
  }, [prompt]);

  return (
    <>
      <style jsx>{`
        .prompt-container {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 100%;
          max-width: 42rem;
          padding: 0 1rem;
          z-index: 50;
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
          min-height: 52px; /* Set a minimum height */
          height: auto;
          overflow-y: auto; /* Show scrollbar if max-height is reached */
        }
        .icon-button {
          padding: 0.5rem;
          border-radius: 0.5rem;
          transition: all 0.2s;
          cursor: pointer;
          background: transparent;
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .icon-button:hover:not(:disabled) {
          background: #f3f4f6;
        }
        .icon-button:disabled {
          cursor: not-allowed;
          opacity: 0.6;
        }
        .enhance-button:hover:not(:disabled) .sparkle-icon {
          color: #9333ea;
        }
        .generate-button {
          background: hsl(var(--primary));
          color: hsl(var(--primary-foreground));
          margin-left: 0.5rem;
        }
        .generate-button:hover:not(:disabled) {
          background-color: hsl(var(--primary) / 0.9);
        }
        .tooltip {
          position: absolute;
          bottom: 100%;
          left: 50%;
          transform: translateX(-50%);
          margin-bottom: 0.5rem;
          padding: 0.25rem 0.5rem;
          background: #1f2937;
          color: white;
          font-size: 0.75rem;
          border-radius: 0.25rem;
          white-space: nowrap;
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.2s;
        }
        .icon-button:hover .tooltip {
          opacity: 1;
        }
        .tooltip::after {
          content: '';
          position: absolute;
          top: 100%;
          left: 50%;
          transform: translateX(-50%);
          border: 4px solid transparent;
          border-top-color: #1f2937;
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin {
          animation: spin 1s linear infinite;
        }
        @media (max-width: 640px) {
          .prompt-container {
            bottom: 1rem;
            top: auto;
            transform: translateX(-50%);
          }
          .prompt-box {
            border-radius: 0.5rem;
          }
        }
        @media (min-width: 641px) and (max-width: 1024px) {
          .prompt-container {
            max-width: 36rem;
          }
        }
      `}</style>
      <div className="prompt-container">
        <div className="prompt-box">
          <form onSubmit={handleSubmit} className="flex items-start p-1">
            <Textarea
              ref={textareaRef}
              id="prompt-input"
              value={prompt}
              onChange={handlePromptChange}
              className="flex-1 px-3 py-2 text-foreground placeholder-muted-foreground focus:outline-none bg-transparent prompt-input resize-none border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
              placeholder="Describe your Arduino circuit..."
              disabled={isGenerating || isEnhancing}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.altKey && !e.shiftKey && !e.metaKey && !e.ctrlKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              rows={1}
            />
            <div className="flex flex-col gap-2 p-1">
                <button
                onClick={handleEnhancePrompt}
                className="icon-button enhance-button group relative"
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
                <div className="tooltip">
                    Enhance Prompt
                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1 w-0 h-0 border-4 border-transparent border-t-gray-800"></div>
                </div>
                </button>
                <button
                type="submit"
                className="icon-button generate-button"
                disabled={isGenerating || isEnhancing || !prompt.trim()}
                aria-label="Generate schematic"
                >
                {isGenerating ? (
                    <LoaderCircle className="animate-spin"/>
                ) : (
                    <ArrowRight />
                )}
                </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
