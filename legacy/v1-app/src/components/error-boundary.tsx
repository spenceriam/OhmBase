
'use client';

import React from 'react';
import { Button } from './ui/button';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ComponentErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
    this.handleReset = this.handleReset.bind(this);
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Component rendering error caught by boundary:', error, errorInfo);
  }

  handleReset() {
    this.setState({ hasError: false, error: null });
    // Optionally, you could try to reload the window or reset app state here
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center h-full w-full bg-red-50 text-red-700 p-4">
          <div className="text-center">
            <h3 className="text-lg font-bold mb-2">Component Rendering Error</h3>
            <p className="text-sm mb-4">There was an issue rendering the schematic. Please check the console for details and try again.</p>
            <Button 
              onClick={this.handleReset}
              variant="destructive"
            >
              Try to Reset
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ComponentErrorBoundary;
