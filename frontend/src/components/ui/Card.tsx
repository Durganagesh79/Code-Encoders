import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hover?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  padding = 'md',
  hover = false,
}) => {
  const paddings = {
    none: '',
    sm: 'p-4',
    md: 'p-5',
    lg: 'p-6',
  };

  return (
    <div
      className={`rounded-card border border-[#E8E3EE] bg-white shadow-card dark:border-[#2C2944] dark:bg-[#1C1A2D] ${
        hover
          ? 'transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D4CBE0] hover:shadow-elevated dark:hover:border-[#3E3960]'
          : ''
      } ${paddings[padding]} ${className}`}
    >
      {children}
    </div>
  );
};
