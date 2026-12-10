import React from 'react';
import { Link } from 'react-router-dom';

interface BrandLogoProps {
  to?: string;
  compact?: boolean;
  onDark?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  to = '/',
  compact = false,
  onDark = false,
}) => (
  <Link to={to} className="group inline-flex items-center gap-2.5">
    <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#8B5CF6] via-[#6D28D9] to-[#F97366] text-white shadow-[0_4px_12px_-2px_rgba(139,92,246,0.45)] transition-transform duration-150 group-hover:scale-[1.03]">
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
        <path
          d="M5 7.5C5 6.12 6.12 5 7.5 5H16.5C17.88 5 19 6.12 19 7.5V16.5C19 17.88 17.88 19 16.5 19H7.5C6.12 19 5 17.88 5 16.5V7.5Z"
          stroke="currentColor"
          strokeWidth="1.75"
        />
        <path
          d="M8.5 12L10.8 14.3L15.8 9.3"
          stroke="#36CFA3"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
    {!compact && (
      <div className="flex flex-col leading-none">
        <span
          className={`font-display text-base font-extrabold tracking-tight ${
            onDark ? 'text-white' : 'text-[#17152D] dark:text-[#F4F1FB]'
          }`}
        >
          Brief<span className="text-[#8B5CF6]">Ready</span>
        </span>
        <span
          className={`mt-0.5 font-mono text-[10px] font-medium uppercase tracking-wider ${
            onDark ? 'text-[#9E99B5]' : 'text-[#858095] dark:text-[#9E99B5]'
          }`}
        >
          Verified Scope
        </span>
      </div>
    )}
  </Link>
);
