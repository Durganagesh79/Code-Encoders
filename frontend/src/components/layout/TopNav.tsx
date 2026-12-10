import React from 'react';
import { Menu, Search, Sun, Moon, ChevronRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { ThemePreference } from '../../types/analysis';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface TopNavProps {
  breadcrumbs: BreadcrumbItem[];
  onMenuClick: () => void;
  workspaceName: string;
  theme: ThemePreference;
  onToggleTheme: () => void;
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  showSearch?: boolean;
}

export const TopNav: React.FC<TopNavProps> = ({
  breadcrumbs,
  onMenuClick,
  workspaceName,
  theme,
  onToggleTheme,
  searchQuery = '',
  onSearchChange,
  showSearch = false,
}) => {
  const navigate = useNavigate();
  const isDark =
    theme === 'dark' ||
    (theme === 'system' &&
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  return (
    <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E8E3EE] bg-[#F4F0E8]/90 px-4 backdrop-blur-md dark:border-[#2C2944] dark:bg-[#11101E]/90 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-btn p-2 text-[#858095] hover:bg-white/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6] lg:hidden dark:hover:bg-[#1C1A2D]"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>

        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
          {breadcrumbs.map((crumb, index) => (
            <React.Fragment key={`${crumb.label}-${index}`}>
              {index > 0 && <ChevronRight className="h-4 w-4 shrink-0 text-[#858095]/70" />}
              {crumb.to ? (
                <Link
                  to={crumb.to}
                  className="truncate text-[#858095] transition-colors hover:text-[#211E31] dark:text-[#9E99B5] dark:hover:text-white"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span className="truncate font-semibold text-[#211E31] dark:text-[#F4F1FB]">
                  {crumb.label}
                </span>
              )}
            </React.Fragment>
          ))}
        </nav>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        {showSearch && onSearchChange && (
          <div className="relative hidden sm:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#858095]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search analyses..."
              aria-label="Search analyses"
              className="w-56 rounded-input border border-[#E8E3EE] bg-white py-1.5 pl-9 pr-3 text-sm text-[#211E31] placeholder:text-[#858095] transition-all focus:border-[#8B5CF6] focus:shadow-[0_0_0_3px_rgba(139,92,246,0.14)] focus:outline-none dark:border-[#2C2944] dark:bg-[#1C1A2D] dark:text-[#F4F1FB]"
            />
          </div>
        )}

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label="Toggle theme"
          title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
          className="rounded-btn border border-[#E8E3EE] bg-white p-2 text-[#858095] transition-colors hover:text-[#211E31] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6] dark:border-[#2C2944] dark:bg-[#1C1A2D] dark:text-[#9E99B5] dark:hover:text-white"
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={() => navigate('/settings')}
          className="hidden items-center gap-2 rounded-btn border border-[#E8E3EE] bg-white px-3 py-1.5 text-xs font-medium text-[#211E31] transition-colors hover:border-[#D4CBE0] sm:inline-flex dark:border-[#2C2944] dark:bg-[#1C1A2D] dark:text-[#F4F1FB]"
          title="Workspace settings"
        >
          <span className="h-2 w-2 rounded-full bg-[#36CFA3]" />
          <span className="max-w-[140px] truncate">{workspaceName}</span>
        </button>
      </div>
    </header>
  );
};
