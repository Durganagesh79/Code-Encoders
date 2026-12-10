import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface DialogProps {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children: React.ReactNode;
}

export const Dialog: React.FC<DialogProps> = ({
  open,
  title,
  description,
  onClose,
  children,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#11101E]/60 p-4 backdrop-blur-sm animate-fade-up"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg rounded-card border border-[#E8E3EE] bg-white p-6 shadow-elevated dark:border-[#2C2944] dark:bg-[#1C1A2D]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-[#211E31] dark:text-[#F4F1FB]">{title}</h3>
            {description && (
              <p className="mt-1 text-sm text-[#858095] dark:text-[#9E99B5]">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg p-1.5 text-[#858095] transition-colors hover:bg-[#F4F0E8] hover:text-[#211E31] dark:hover:bg-[#25223B]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
};
