import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'gradient' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  children,
  className = '',
  disabled,
  ...props
}) => {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium rounded-btn transition-all duration-150 active:scale-[0.985] focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#8B5CF6] dark:focus-visible:ring-offset-[#11101E] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 select-none';

  const variants: Record<string, string> = {
    primary:
      'bg-[#17152D] text-white hover:bg-[#242044] shadow-sm dark:bg-[#8B5CF6] dark:hover:bg-[#7C3AED]',
    gradient:
      'bg-gradient-to-r from-[#8B5CF6] via-[#7C3AED] to-[#F97366] text-white shadow-[0_6px_18px_-4px_rgba(139,92,246,0.45)] hover:brightness-105',
    secondary:
      'bg-[#8B5CF6] text-white hover:bg-[#7C3AED] shadow-sm',
    outline:
      'border border-[#E8E3EE] bg-white text-[#211E31] hover:bg-[#FAF8F4] hover:border-[#D5CCE2] shadow-[0_1px_2px_rgba(23,21,45,0.03)] dark:bg-[#1C1A2D] dark:border-[#2C2944] dark:text-[#F4F1FB] dark:hover:bg-[#25223B]',
    ghost:
      'text-[#858095] hover:text-[#211E31] hover:bg-[#E8E3EE]/50 dark:text-[#9E99B5] dark:hover:text-[#F4F1FB] dark:hover:bg-[#25223B]',
    danger: 'bg-[#F06B75] text-white hover:bg-[#E0535E] shadow-sm',
  };

  const sizes: Record<string, string> = {
    sm: 'text-xs px-3 py-1.5 min-h-[32px]',
    md: 'text-sm px-4 py-2 min-h-[38px]',
    lg: 'text-sm px-5 py-2.5 min-h-[44px]',
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 shrink-0 animate-spin" /> : icon}
      {children}
    </button>
  );
};
