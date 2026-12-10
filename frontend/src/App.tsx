import React, { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ToastProvider } from './components/ui/Toast';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { AnalyzePage } from './pages/AnalyzePage';
import { AnalysisDetailPage } from './pages/AnalysisDetailPage';
import { BriefEditorPage } from './pages/BriefEditorPage';
import { HistoryPage } from './pages/HistoryPage';
import { SettingsPage } from './pages/SettingsPage';
import { loadSettings, saveSettings } from './storage/localStore';
import { AppSettings, ThemePreference } from './types/analysis';

function resolveEffectiveTheme(pref: ThemePreference): 'light' | 'dark' {
  if (pref === 'dark') return 'dark';
  if (pref === 'light') return 'light';
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

export const AppRoutes: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());

  useEffect(() => {
    const applyTheme = () => {
      const effective = resolveEffectiveTheme(settings.theme);
      const root = document.documentElement;
      if (effective === 'dark') {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    };

    applyTheme();
    saveSettings(settings);

    if (
      settings.theme === 'system' &&
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function'
    ) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const listener = () => applyTheme();
      mq.addEventListener?.('change', listener);
      return () => mq.removeEventListener?.('change', listener);
    }
    return undefined;
  }, [settings]);

  const toggleTheme = () => {
    setSettings((prev) => {
      const currentEffective = resolveEffectiveTheme(prev.theme);
      return {
        ...prev,
        theme: currentEffective === 'dark' ? 'light' : 'dark',
      };
    });
  };

  return (
    <Routes>
      <Route
        path="/"
        element={<LandingPage theme={settings.theme} onToggleTheme={toggleTheme} />}
      />
      <Route
        path="/dashboard"
        element={<DashboardPage settings={settings} onToggleTheme={toggleTheme} />}
      />
      <Route
        path="/analyze"
        element={<AnalyzePage settings={settings} onToggleTheme={toggleTheme} />}
      />
      <Route
        path="/analysis/:id"
        element={<AnalysisDetailPage settings={settings} onToggleTheme={toggleTheme} />}
      />
      <Route
        path="/brief/:id"
        element={<BriefEditorPage settings={settings} onToggleTheme={toggleTheme} />}
      />
      <Route
        path="/history"
        element={<HistoryPage settings={settings} onToggleTheme={toggleTheme} />}
      />
      <Route
        path="/settings"
        element={<SettingsPage settings={settings} onUpdateSettings={setSettings} />}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;
