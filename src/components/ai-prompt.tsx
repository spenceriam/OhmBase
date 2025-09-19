'use client';

import React, { useState } from 'react';
import { Check, Sparkles, ArrowRight } from 'lucide-react';
import { Textarea } from './ui/textarea';

interface AiPromptProps {
  onPromptSubmit: (prompt: string) => Promise<void>;
}

export default function AiPrompt({ onPromptSubmit }: AiPromptProps) {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isEnhanced, setIsEnhanced] = useState(false);

  const handleEnhancePrompt = () => {
    if (!prompt.trim() || isLoading) {
      const input = document.getElementById('prompt-input');
      if (input) {
        input.style.animation = 'shake 0.3s';
        setTimeout(() => input.style.animation = '', 300);
      }
      return;
    }

    let enhanced = prompt;

    if (!enhanced.toLowerCase().includes('arduino')) {
      enhanced = 'Arduino Uno with ' + enhanced;
    }
    enhanced = enhanced
      .replace(/\bled\b/gi, 'red LED with 220Ω series resistor')
      .replace(/\bbutton\b/gi, 'push button with 10kΩ pull-down resistor')
      .replace(/\bservo\b/gi, 'servo motor on PWM pin')
      .replace(/pin (\d+)/gi, 'digital pin D$1');
    if (!enhanced.includes('ground') && !enhanced.includes('GND')) {
      enhanced += ' with proper ground connections';
    }
    if (!enhanced.includes('power') && !enhanced.includes('battery') && !enhanced.includes('USB')) {
      enhanced += ' powered via USB';
    }

    setPrompt(enhanced);
    setIsEnhanced(true);
  };
  
  const handleSubmit = async (e: React.FormEvent | Event) => {
    e.preventDefault();
    if (!prompt.trim() || isLoading) return;

    setIsLoading(true);
    await onPromptSubmit(prompt);
    setIsLoading(false);
    setPrompt('');
    setIsEnhanced(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      handleSubmit(e);
    }
    if (isEnhanced) {
        setIsEnhanced(false);
    }
  };

  return (
    <>
      <style jsx>{`
        .prompt-container {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 100%;
          max-width: 42rem; /* 672px */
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
            height: 156px;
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
        .icon-button:hover {
          background: #f3f4f6;
        }
        .enhance-button:hover .sparkle-icon {
          color: #9333ea;
        }
        .generate-button {
          background: hsl(var(--primary));
          color: hsl(var(--primary-foreground));
          margin-left: 0.5rem;
        }
        .generate-button:hover {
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
        @media (max-width: 640px) {
          .prompt-container {
            bottom: 1rem;
            padding: 0 0.5rem;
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
        @media (min-width: 1025px) {
          .prompt-container {
            max-width: 48rem;
          }
        }
      `}</style>
      <div className="prompt-container">
        <div className="prompt-box">
          <form onSubmit={handleSubmit} className="flex items-start p-1">
            <Textarea
              id="prompt-input"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1 px-3 py-2 text-foreground placeholder-muted-foreground focus:outline-none bg-transparent prompt-input resize-none border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
              placeholder="Describe your Arduino circuit... (Ctrl+Enter to submit)"
              disabled={isLoading}
            />
            <div className="flex flex-col gap-2 p-1">
                <button
                onClick={handleEnhancePrompt}
                className="icon-button enhance-button group relative"
                type="button"
                aria-label="Enhance prompt"
                disabled={isLoading}
                >
                    {isEnhanced ? (
                        <Check className="text-green-600" />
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
                disabled={isLoading}
                aria-label="Generate schematic"
                >
                {isLoading ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-foreground"></div>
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
