import React, { useEffect, useState } from 'react';

interface SvgWrapperProps {
  svgString: string;
  width: number;
  height: number;
  className?: string;
}

export const SvgWrapper: React.FC<SvgWrapperProps> = ({ svgString, width, height, className, ...props }) => {
  const viewBox = `0 0 ${width} ${height}`;
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);
  
  const createMarkup = () => {
    if (typeof window === 'undefined') {
      return { __html: '' };
    }
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgString, "image/svg+xml");
    const svgElement = doc.documentElement;
    
    // This is a hack to get around the fact that dangerouslySetInnerHTML doesn't handle attributes on the root SVG element.
    // We are extracting the innerHTML of the parsed SVG.
    return { __html: svgElement.innerHTML };
  };

  if (!isMounted) {
    return <svg viewBox={viewBox} className={className} width={width} height={height} {...props} />;
  }

  return (
    <svg 
      viewBox={viewBox} 
      className={className}
      width={width}
      height={height}
      {...props}
      dangerouslySetInnerHTML={createMarkup()}
    />
  );
};
