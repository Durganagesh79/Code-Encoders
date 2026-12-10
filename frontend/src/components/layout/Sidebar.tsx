import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Sparkles,
  History,
  FileText,
  Settings,
  X,
  ShieldCheck,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  latestAnalysisId?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ open, onClose, latestAnalysisId }) => {
  const [collapsed, setCollapsed] = useState(false);

  const navItems = [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/analyze', label: 'New Analysis', icon: Sparkles, end: true },
    { to: '/history', label: 'Analysis History', icon: History, end: true },
    {
      to: latestAnalysisId ? `/brief/${latestAnalysisId}` : '/history',
      label: 'Project Briefs',
      icon: FileText,
      end: !latestAnalysisId,
    },
    { to: '/settings', label: 'Settings', icon: Settings, end: true },
  ];

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
      isActive
        ? 'bg-[#8B5CF6]/20 text-white shadow-[inset_3px_0_0_#8B5CF6]'
        : 'text-[#B9B3CE] hover:bg-white/8 hover:text-white'
    } ${collapsed ? 'lg:justify-center lg:px-2' : ''}`;

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-[#11101E]/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-50 flex flex-col border-r border-white/10 bg-[#17152D] text-white transition-all duration-200 lg:static lg:translate-x-0 ${
          collapsed ? 'w-64 lg:w-20' : 'w-64'
        } ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          <BrandLogo to="/" compact={collapsed} onDark />
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden rounded-lg p-1.5 text-[#9E99B5] transition-colors hover:bg-white/10 hover:text-white lg:inline-flex"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-[#9E99B5] hover:bg-white/10 lg:hidden"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {!collapsed && (
          <div className="px-4 pb-2 pt-5">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#858095]">
              Workspace
            </span>
          </div>
        )}

        <nav className={`flex-1 space-y-1 px-3 ${collapsed ? 'pt-4' : ''}`} aria-label="Main Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.end}
                onClick={onClose}
                title={collapsed ? item.label : undefined}
                className={linkClass}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {!collapsed && (
          <div className="border-t border-white/10 p-4">
            <div className="rounded-xl border border-white/10 bg-white/5 p-3.5 text-xs text-[#B9B3CE]">
              <div className="flex items-center gap-1.5 font-semibold text-white">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#36CFA3]" />
                Evidence-First Rule
              </div>
              <p className="mt-1.5 leading-relaxed">
                Confirmed items always link to exact source text. Unspecified items stay{' '}
                <span className="font-medium text-white">To be confirmed</span>.
              </p>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};
