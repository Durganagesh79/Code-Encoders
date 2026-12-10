import React from 'react';

export const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    className={`animate-pulse rounded-lg bg-[#E8E3EE]/80 dark:bg-[#25223B] ${className}`}
    aria-hidden="true"
  />
);

export const AnalysisSkeleton: React.FC = () => (
  <div className="mx-auto max-w-7xl space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="space-y-2">
        <Skeleton className="h-7 w-64" />
        <Skeleton className="h-4 w-48" />
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-9 w-28 rounded-btn" />
        <Skeleton className="h-9 w-28 rounded-btn" />
        <Skeleton className="h-9 w-36 rounded-btn" />
      </div>
    </div>
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {[1, 2, 3].map((idx) => (
        <Skeleton key={idx} className="h-24 w-full rounded-card" />
      ))}
    </div>
    <Skeleton className="h-44 w-full rounded-card" />
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <Skeleton className="h-96 rounded-card lg:col-span-5" />
      <Skeleton className="h-96 rounded-card lg:col-span-7" />
    </div>
  </div>
);

export const HistorySkeleton: React.FC = () => (
  <div className="space-y-3">
    {[1, 2, 3].map((idx) => (
      <Skeleton key={idx} className="h-28 w-full rounded-card" />
    ))}
  </div>
);
