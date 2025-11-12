import React from 'react';

const WandIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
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
    <path d="M15 4V2" />
    <path d="M15 10V8" />
    <path d="M12.5 7.5h-1" />
    <path d="M17.5 7.5h-1" />
    <path d="m3 21 9-9" />
    <path d="M12.5 12.5 15 15" />
    <path d="M15 18a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
    <path d="m21 3-9 9" />
  </svg>
);

export default WandIcon;
