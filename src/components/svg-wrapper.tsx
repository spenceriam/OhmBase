import React from 'react';

interface SvgWrapperProps extends React.SVGProps<SVGSVGElement> {
  svgString: string;
}

export const SvgWrapper: React.FC<SvgWrapperProps> = ({ svgString, width, height, className, ...props }) => {
  return (
    <svg 
      viewBox={`0 0 ${width} ${height}`} 
      className={className}
      {...props}
      dangerouslySetInnerHTML={{ __html: svgString }}
    />
  );
};
