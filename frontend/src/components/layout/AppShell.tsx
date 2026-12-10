import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { BreadcrumbItem, TopNav } from './TopNav';
import { AppSettings } from '../../types/analysis';

interface AppShellProps {
  breadcrumbs: BreadcrumbItem[];
  settings: AppSettings;
  onToggleTheme: () => void;
  latestAnalysisId?: string;
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  showSearch?: boolean;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  breadcrumbs,
  settings,
  onToggleTheme,
  latestAnalysisId,
  searchQuery,
  onSearchChange,
  showSearch,
  children,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#F4F0E8] text-[#211E31] dark:bg-[#11101E] dark:text-[#F4F1FB]">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        latestAnalysisId={latestAnalysisId}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopNav
          breadcrumbs={breadcrumbs}
          onMenuClick={() => setSidebarOpen(true)}
          workspaceName={settings.workspaceName}
          theme={settings.theme}
          onToggleTheme={onToggleTheme}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          showSearch={showSearch}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
};
