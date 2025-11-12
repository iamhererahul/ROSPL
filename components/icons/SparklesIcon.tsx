import React from 'react';

const SparklesIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width="24" 
    height="24" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    {...props}
  >
    <path d="M9.9 2.25a.75.75 0 0 1 1.2 0l1.63 3.32a.75.75 0 0 0 .56.41l3.66.53a.75.75 0 0 1 .42 1.28l-2.65 2.58a.75.75 0 0 0-.22.66l.63 3.65a.75.75 0 0 1-1.09.79l-3.27-1.72a.75.75 0 0 0-.7 0l-3.27 1.72a.75.75 0 0 1-1.09-.79l.63-3.65a.75.75 0 0 0-.22-.66L2.3 7.8a.75.75 0 0 1 .42-1.28l3.66-.53a.75.75 0 0 0 .56-.41L9.9 2.25Z" />
    <path d="M18 10a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5A.75.75 0 0 1 18 10Z" />
    <path d="M20.25 17.25a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5a.75.75 0 0 1 .75-.75Z" />
    <path d="M15.75 17.25a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5a.75.75 0 0 1 .75-.75Z" />
  </svg>
);

export default SparklesIcon;