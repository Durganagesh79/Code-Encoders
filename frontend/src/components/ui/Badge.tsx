import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle, ShieldAlert, Info } from 'lucide-react';

type BadgeTone =
  | 'confirmed'
  | 'unclear'
  | 'missing'
  | 'high'
  | 'medium'
  | 'low'
  | 'neutral'
  | 'blue'
  | 'violet'
  | 'coral'
  | 'mint';

interface BadgeProps {
  tone?: BadgeTone;
  children: React.ReactNode;
  showIcon?: boolean;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  confirmed:
    'bg-[#36CFA3]/12 text-[#169C77] border-[#36CFA3]/35 dark:bg-[#36CFA3]/15 dark:text-[#5BE3BC] dark:border-[#36CFA3]/30',
  mint:
    'bg-[#36CFA3]/12 text-[#169C77] border-[#36CFA3]/35 dark:bg-[#36CFA3]/15 dark:text-[#5BE3BC] dark:border-[#36CFA3]/30',
  unclear:
    'bg-[#F5B84B]/15 text-[#B47812] border-[#F5B84B]/40 dark:bg-[#F5B84B]/15 dark:text-[#F7C972] dark:border-[#F5B84B]/30',
  missing:
    'bg-[#F06B75]/12 text-[#C83E4A] border-[#F06B75]/35 dark:bg-[#F06B75]/15 dark:text-[#F58E96] dark:border-[#F06B75]/30',
  high:
    'bg-[#F06B75]/12 text-[#C83E4A] border-[#F06B75]/35 dark:bg-[#F06B75]/15 dark:text-[#F58E96] dark:border-[#F06B75]/30',
  medium:
    'bg-[#F5B84B]/15 text-[#B47812] border-[#F5B84B]/40 dark:bg-[#F5B84B]/15 dark:text-[#F7C972] dark:border-[#F5B84B]/30',
  low:
    'bg-[#36CFA3]/10 text-[#169C77] border-[#36CFA3]/30 dark:bg-[#36CFA3]/15 dark:text-[#5BE3BC] dark:border-[#36CFA3]/25',
  neutral:
    'bg-[#F4F0E8] text-[#5C576F] border-[#E8E3EE] dark:bg-[#25223B] dark:text-[#B9B3CE] dark:border-[#353152]',
  blue:
    'bg-[#8B5CF6]/10 text-[#6D28D9] border-[#8B5CF6]/30 dark:bg-[#8B5CF6]/15 dark:text-[#C4B5FD] dark:border-[#8B5CF6]/30',
  violet:
    'bg-[#8B5CF6]/10 text-[#6D28D9] border-[#8B5CF6]/30 dark:bg-[#8B5CF6]/15 dark:text-[#C4B5FD] dark:border-[#8B5CF6]/30',
  coral:
    'bg-[#F97366]/12 text-[#C94538] border-[#F97366]/35 dark:bg-[#F97366]/15 dark:text-[#FCA299] dark:border-[#F97366]/30',
};

export const Badge: React.FC<BadgeProps> = ({
  tone = 'neutral',
  children,
  showIcon = false,
  className = '',
}) => {
  const renderIcon = () => {
    if (!showIcon) return null;
    switch (tone) {
      case 'confirmed':
      case 'mint':
        return <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />;
      case 'unclear':
      case 'medium':
        return <AlertTriangle className="h-3.5 w-3.5 shrink-0" />;
      case 'missing':
        return <XCircle className="h-3.5 w-3.5 shrink-0" />;
      case 'high':
        return <ShieldAlert className="h-3.5 w-3.5 shrink-0" />;
      default:
        return <Info className="h-3.5 w-3.5 shrink-0" />;
    }
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${TONE_CLASSES[tone]} ${className}`}
    >
      {renderIcon()}
      {children}
    </span>
  );
};

export const StatusBadge = Badge;
