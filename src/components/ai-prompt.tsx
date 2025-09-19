'use client';

import React, { useState } from 'react';

interface AiPromptProps {
  onPromptSubmit: (prompt: string) => Promise<void>;
}

const SparkleIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M12 3L9.5 8.5L4 11L9.5 13.5L12 19L14.5 13.5L20 11L14.5 8.5L12 3Z"/>
    <path d="M5 3v4"/>
    <path d="M19 17v4"/>
  </svg>
);

const ArrowRightIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    {...props}
  >
    <line x1="5" y1="12" x2="19" y2="12"></line>
    <polyline points="12 5 19 12 12 19"></polyline>
  </svg>
);

export default function AiPrompt({ onPromptSubmit }: AiPromptProps) {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [enhancedPrompt, setEnhancedPrompt] = useState<string | null>(null);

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
    setEnhancedPrompt(enhanced);
    
    setTimeout(() => {
      handleSubmit(new Event('submit'), enhanced);
    }, 800);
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

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSubmit(e);
    }
    if (e.key !== 'Tab') {
      setEnhancedPrompt(null);
    }
  };

  return (
    <>
      <style jsx>{`
        .prompt-container {
          position: absolute;
          bottom: 2rem; /* 32px */
          left: 50%;
          transform: translateX(-50%);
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
          <form onSubmit={handleSubmit} className="flex items-center p-1">
            
            <input
              id="prompt-input"
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1 px-3 py-2 text-foreground placeholder-muted-foreground focus:outline-none bg-transparent"
              placeholder="Describe your Arduino circuit..."
              disabled={isLoading}
            />
            <button
              onClick={handleEnhancePrompt}
              className="icon-button enhance-button group relative"
              type="button"
              aria-label="Enhance prompt"
              disabled={isLoading}
            >
              <SparkleIcon className="sparkle-icon text-muted-foreground group-hover:text-purple-600 transition-colors" />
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
                <ArrowRightIcon />
              )}
            </button>
          </form>
        </div>
        {enhancedPrompt && (
          <div className="mt-2 p-3 bg-purple-50 border border-purple-200 rounded-lg text-sm text-purple-900">
            <span className="font-medium">Enhanced:</span>
            <span className="ml-2">{enhancedPrompt}</span>
          </div>
        )}
      </div>
    </>
  );
}
