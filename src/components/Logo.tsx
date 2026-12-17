import React from 'react';

export const Logo: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect
      x="3"
      y="3"
      width="34"
      height="34"
      rx="10"
      className="stroke-[#5E2329] dark:stroke-[#D9B282]"
      strokeWidth="2"
    />
    <path
      d="M11 16H25V23C25 26.866 21.866 30 18 30C14.134 30 11 26.866 11 23V16Z"
      className="fill-[#4D1B20] dark:fill-[#F0DFD0]"
    />
    <path
      d="M25 18H27.5C29.1569 18 30.5 19.3431 30.5 21C30.5 22.6569 29.1569 24 27.5 24H25"
      className="stroke-[#4D1B20] dark:stroke-[#F0DFD0]"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M15 10.5C15 11.8 16 12.2 16 13.5M20 9.5C20 11 21 11.4 21 13"
      className="stroke-[#C99A6B] dark:stroke-[#D9B282]"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);
