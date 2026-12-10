import React from 'react';

interface TooltipProps {
  content: string;
  children: React.ReactNode;
}

export const Tooltip: React.FC<TooltipProps> = ({ content, children }) => (
  <span className="group relative inline-flex items-center">
    {children}
    <span
      role="tooltip"
      className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 hidden w-60 -translate-x-1/2 rounded-lg bg-[#0F172A] px-3 py-2 text-xs font-normal text-white shadow-elevated group-hover:block dark:bg-slate-700"
    >
      {content}
    </span>
  </span>
);

