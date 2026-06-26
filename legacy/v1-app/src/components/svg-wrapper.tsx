import React, { useEffect, useState } from 'react';

interface SvgWrapperProps {
  svgString: string;
  width: number;
  height: number;
  className?: string;
}

export const SvgWrapper: React.FC<SvgWrapperProps> = ({ svgString, ...props }) => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);
  
  const createMarkup = () => {
    if (typeof window === 'undefined' || !svgString) {
      return { __html: '' };
    }
    return { __html: svgString };
  };

  if (!isMounted) {
    return <g {...props} />;
  }

  return (
    <g 
      {...props}
      dangerouslySetInnerHTML={createMarkup()}
    />
  );
};

    