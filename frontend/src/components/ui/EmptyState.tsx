import React from 'react';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
}) => (
  <div className="flex flex-col items-center justify-center rounded-card border border-dashed border-[#D8D0E4] bg-[#FAF8F4]/90 px-6 py-12 text-center dark:border-[#2C2944] dark:bg-[#17152D]/60">
    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#8B5CF6]/20 bg-[#8B5CF6]/10 text-[#8B5CF6] shadow-sm">
      {icon}
    </div>
    <h3 className="text-base font-semibold text-[#211E31] dark:text-[#F4F1FB]">{title}</h3>
    <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#858095] dark:text-[#9E99B5]">
      {description}
    </p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);
