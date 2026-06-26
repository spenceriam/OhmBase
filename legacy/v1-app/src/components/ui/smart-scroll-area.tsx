/**
 * Smart ScrollArea Component
 * Enhanced ScrollArea that only shows scrollbar when content exceeds viewport
 */

"use client"

import * as React from "react"
import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area"
import { cn } from "@/lib/utils"
import { useSmartScrollbar } from "@/hooks/useSmartScrollbar"

interface SmartScrollAreaProps extends React.ComponentPropsWithoutRef<typeof ScrollAreaPrimitive.Root> {
  /** Threshold in pixels before showing scrollbar */
  threshold?: number;
  /** Whether to enable smart scrollbar behavior */
  smartScrollbar?: boolean;
  /** Show scroll indicator when content overflows but scrollbar is hidden */
  showScrollIndicator?: boolean;
}

const SmartScrollArea = React.forwardRef<
  React.ElementRef<typeof ScrollAreaPrimitive.Root>,
  SmartScrollAreaProps
>(({ 
  className, 
  children, 
  threshold = 20, 
  smartScrollbar = true,
  showScrollIndicator = true,
  ...props 
}, ref) => {
  const { state, contentRef, viewportRef, forceUpdate } = useSmartScrollbar({
    threshold,
    enabled: smartScrollbar
  });

  // Force update when children change
  React.useEffect(() => {
    forceUpdate();
  }, [children, forceUpdate]);

  return (
    <ScrollAreaPrimitive.Root
      ref={ref}
      className={cn("relative overflow-hidden", className)}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport 
        ref={viewportRef}
        className="h-full w-full rounded-[inherit]"
      >
        <div ref={contentRef}>
          {children}
        </div>
      </ScrollAreaPrimitive.Viewport>
      
      {/* Conditionally render scrollbar based on smart detection */}
      {(!smartScrollbar || state.showScrollbar) && (
        <SmartScrollBar />
      )}
      
      {/* Optional scroll indicator when content overflows but scrollbar is hidden */}
      {smartScrollbar && showScrollIndicator && state.isOverflowing && !state.showScrollbar && (
        <div className="absolute bottom-2 right-2 bg-gray-800 text-white text-xs px-2 py-1 rounded-md opacity-75 pointer-events-none">
          More below
        </div>
      )}
      
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  )
})
SmartScrollArea.displayName = "SmartScrollArea"

const SmartScrollBar = React.forwardRef<
  React.ElementRef<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>,
  React.ComponentPropsWithoutRef<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>
>(({ className, orientation = "vertical", ...props }, ref) => (
  <ScrollAreaPrimitive.ScrollAreaScrollbar
    ref={ref}
    orientation={orientation}
    className={cn(
      "flex touch-none select-none transition-all duration-300 ease-in-out",
      orientation === "vertical" &&
        "h-full w-2.5 border-l border-l-transparent p-[1px]",
      orientation === "horizontal" &&
        "h-2.5 flex-col border-t border-t-transparent p-[1px]",
      className
    )}
    {...props}
  >
    <ScrollAreaPrimitive.ScrollAreaThumb 
      className="relative flex-1 rounded-full bg-border transition-all duration-200 hover:bg-gray-400" 
    />
  </ScrollAreaPrimitive.ScrollAreaScrollbar>
))
SmartScrollBar.displayName = "SmartScrollBar"

export { SmartScrollArea, SmartScrollBar }
