import React from 'react';

export const ArduinoUnoIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg width="80" height="53" viewBox="0 0 80 53" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect width="80" height="53" rx="4" fill="#00979D"/>
    <rect x="5" y="5" width="48" height="43" rx="2" fill="#006C71"/>
    <rect x="56" y="5" width="19" height="19" rx="2" fill="#006C71"/>
    <rect x="14" y="9" width="30" height="20" fill="#333"/>
    <rect x="18" y="32" width="22" height="4" fill="#333"/>
    <rect x="62" y="9" width="7" height="7" fill="#AAA"/>
    <circle cx="76" cy="49" r="2" fill="#004A4E"/>
    <circle cx="4" cy="4" r="2" fill="#004A4E"/>
    <circle cx="76" cy="4" r="2" fill="#004A4E"/>
    <circle cx="4" cy="49" r="2" fill="#004A4E"/>
  </svg>
);

export const LedIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M20 35 V 25" stroke="currentColor" strokeWidth="2"/>
    <path d="M15 35 V 28" stroke="currentColor" strokeWidth="2"/>
    <circle cx="20" cy="15" r="10" fill="hsl(var(--destructive)/.5)" stroke="hsl(var(--destructive))" strokeWidth="2"/>
    <path d="M12 10 l 4 -4" stroke="hsl(var(--foreground))" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M16 10 l 4 -4" stroke="hsl(var(--foreground))" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const ResistorIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg width="60" height="20" viewBox="0 0 60 20" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M0 10 H 10 L 15 5 L 20 15 L 25 5 L 30 15 L 35 5 L 40 15 L 45 10 H 60" stroke="currentColor" strokeWidth="2" fill="none"/>
  </svg>
);

export const ButtonIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <circle cx="20" cy="20" r="12" fill="hsl(var(--secondary))" stroke="currentColor" strokeWidth="2"/>
    <circle cx="20" cy="20" r="8" fill="hsl(var(--primary))" />
    <path d="M5 10 H 12" stroke="currentColor" strokeWidth="2" />
    <path d="M5 30 H 12" stroke="currentColor" strokeWidth="2" />
    <path d="M28 10 H 35" stroke="currentColor" strokeWidth="2" />
    <path d="M28 30 H 35" stroke="currentColor" strokeWidth="2" />
  </svg>
);

export const PowerIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M20 5V15" stroke="hsl(var(--accent))" strokeWidth="3" strokeLinecap="round"/>
      <path d="M20 25V35" stroke="hsl(var(--accent))" strokeWidth="3" strokeLinecap="round"/>
      <rect x="10" y="15" width="20" height="10" rx="2" fill="hsl(var(--accent))"/>
    </svg>
);
