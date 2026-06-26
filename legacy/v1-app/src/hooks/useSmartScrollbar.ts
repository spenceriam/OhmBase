/**
 * Smart Scrollbar Hook
 * Manages dynamic scrollbar visibility based on content height vs viewport height
 */

import { useState, useEffect, useRef, useCallback } from 'react';

interface UseSmartScrollbarOptions {
  /** Threshold in pixels - show scrollbar when content exceeds viewport by this amount */
  threshold?: number;
  /** Debounce delay for resize calculations in milliseconds */
  debounceDelay?: number;
  /** Enable/disable the smart scrollbar behavior */
  enabled?: boolean;
}

interface SmartScrollbarState {
  /** Whether scrollbar should be visible */
  showScrollbar: boolean;
  /** Content height in pixels */
  contentHeight: number;
  /** Viewport height in pixels */
  viewportHeight: number;
  /** Whether content overflows viewport */
  isOverflowing: boolean;
  /** Scroll percentage (0-100) */
  scrollPercentage: number;
}

export function useSmartScrollbar(options: UseSmartScrollbarOptions = {}): {
  state: SmartScrollbarState;
  contentRef: React.RefObject<HTMLDivElement>;
  viewportRef: React.RefObject<HTMLDivElement>;
  forceUpdate: () => void;
} {
  const {
    threshold = 20,
    debounceDelay = 100,
    enabled = true
  } = options;

  const contentRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const debounceTimeoutRef = useRef<NodeJS.Timeout>();

  const [state, setState] = useState<SmartScrollbarState>({
    showScrollbar: false,
    contentHeight: 0,
    viewportHeight: 0,
    isOverflowing: false,
    scrollPercentage: 0
  });

  const calculateScrollbarVisibility = useCallback(() => {
    if (!enabled || !contentRef.current || !viewportRef.current) {
      setState(prev => ({ ...prev, showScrollbar: false }));
      return;
    }

    const content = contentRef.current;
    const viewport = viewportRef.current;

    const contentHeight = content.scrollHeight;
    const viewportHeight = viewport.clientHeight;
    const isOverflowing = contentHeight > viewportHeight + threshold;
    const scrollTop = viewport.scrollTop;
    const scrollPercentage = contentHeight > viewportHeight 
      ? (scrollTop / (contentHeight - viewportHeight)) * 100 
      : 0;

    setState({
      showScrollbar: isOverflowing,
      contentHeight,
      viewportHeight,
      isOverflowing,
      scrollPercentage: Math.min(100, Math.max(0, scrollPercentage))
    });
  }, [enabled, threshold]);

  const debouncedCalculate = useCallback(() => {
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }
    
    debounceTimeoutRef.current = setTimeout(() => {
      calculateScrollbarVisibility();
    }, debounceDelay);
  }, [calculateScrollbarVisibility, debounceDelay]);

  // Initial calculation
  useEffect(() => {
    calculateScrollbarVisibility();
  }, [calculateScrollbarVisibility]);

  // ResizeObserver for content and viewport changes
  useEffect(() => {
    if (!enabled) return;

    const resizeObserver = new ResizeObserver(() => {
      debouncedCalculate();
    });

    if (contentRef.current) {
      resizeObserver.observe(contentRef.current);
    }
    
    if (viewportRef.current) {
      resizeObserver.observe(viewportRef.current);
    }

    return () => {
      resizeObserver.disconnect();
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, [enabled, debouncedCalculate]);

  // Window resize listener
  useEffect(() => {
    if (!enabled) return;

    const handleResize = () => {
      debouncedCalculate();
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [enabled, debouncedCalculate]);

  // Scroll event listener for scroll percentage
  useEffect(() => {
    if (!enabled || !viewportRef.current) return;

    const viewport = viewportRef.current;
    const handleScroll = () => {
      if (!contentRef.current) return;
      
      const contentHeight = contentRef.current.scrollHeight;
      const viewportHeight = viewport.clientHeight;
      const scrollTop = viewport.scrollTop;
      
      const scrollPercentage = contentHeight > viewportHeight 
        ? (scrollTop / (contentHeight - viewportHeight)) * 100 
        : 0;

      setState(prev => ({
        ...prev,
        scrollPercentage: Math.min(100, Math.max(0, scrollPercentage))
      }));
    };

    viewport.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      viewport.removeEventListener('scroll', handleScroll);
    };
  }, [enabled]);

  const forceUpdate = useCallback(() => {
    calculateScrollbarVisibility();
  }, [calculateScrollbarVisibility]);

  return {
    state,
    contentRef,
    viewportRef,
    forceUpdate
  };
}
