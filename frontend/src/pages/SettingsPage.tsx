import React, { useEffect, useState } from 'react';
import {
  Save,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  KeyRound,
  RefreshCw,
  Sun,
  Moon,
  Monitor,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Dialog } from '../components/ui/Dialog';
import { ApiError, HealthResponse, checkHealth, saveGeminiApiKey } from '../api/client';
import { AppSettings, ThemePreference } from '../types/analysis';
import { useToast } from '../components/ui/Toast';

interface SettingsPageProps {
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  onUpdateSettings,
}) => {
  const { pushToast } = useToast();
  const [workspaceName, setWorkspaceName] = useState(settings.workspaceName);
  const [theme, setTheme] = useState<ThemePreference>(settings.theme);
  const [preferDemoMode, setPreferDemoMode] = useState(settings.preferDemoMode);
  const [autosave, setAutosave] = useState(settings.autosaveLocalHistory);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthError, setHealthError] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [savingKey, setSavingKey] = useState(false);
  const [checkingHealth, setCheckingHealth] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const probeHealth = () => {
    setCheckingHealth(true);
    checkHealth()
      .then((res) => {
        setHealth(res);
        setHealthError(false);
      })
      .catch(() => setHealthError(true))
      .finally(() => setCheckingHealth(false));
  };

  useEffect(() => {
    probeHealth();
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings({
      ...settings,
      workspaceName: workspaceName.trim() || 'Default Workspace',
      theme,
      preferDemoMode,
      autosaveLocalHistory: autosave,
    });
    pushToast({ title: 'Preferences saved', tone: 'success' });
  };

  const clearLocalHistory = () => {
    localStorage.removeItem('briefready_analyses_v1');
    setConfirmClearOpen(false);
    pushToast({ title: 'Local browser history cleared', tone: 'info' });
  };

  const handleSaveApiKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKeyInput.trim()) return;
    setSavingKey(true);
    try {
      const updated = await saveGeminiApiKey(apiKeyInput.trim());
      setHealth(updated);
      setApiKeyInput('');
      pushToast({
        title: 'Gemini API key saved to backend/.env',
        description: 'Live Gemini AI analysis is now enabled.',
        tone: 'success',
      });
    } catch (err) {
      pushToast({
        title: 'Could not save API key',
        description: err instanceof ApiError ? err.message : 'Check backend connection.',
        tone: 'error',
      });
    } finally {
      setSavingKey(false);
    }
  };

  const themeOptions: Array<{
    key: ThemePreference;
    label: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { key: 'light', label: 'Light (Warm Ivory)', desc: 'Editorial daylight theme', icon: Sun },
    { key: 'dark', label: 'Dark (Midnight Plum)', desc: 'Low-glare night theme', icon: Moon },
    { key: 'system', label: 'System Preference', desc: 'Matches your OS theme', icon: Monitor },
  ];

  return (
    <AppShell
      breadcrumbs={[
        { label: 'BriefReady', to: '/' },
        { label: 'Dashboard', to: '/dashboard' },
        { label: 'Settings' },
      ]}
      settings={settings}
      onToggleTheme={() =>
        onUpdateSettings({
          ...settings,
          theme: settings.theme === 'dark' ? 'light' : 'dark',
        })
      }
    >
      <div className="mx-auto max-w-3xl space-y-6 animate-fade-up">
        <div>
          <h1 className="text-2xl font-bold text-[#17152D] sm:text-3xl dark:text-white">
            Settings
          </h1>
          <p className="mt-1 text-sm text-[#858095] dark:text-[#9E99B5]">
            Configure appearance, workspace preferences, AI configuration, and local data controls.
          </p>
        </div>

        {/* Backend & AI Status */}
        <Card>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[#17152D] dark:text-white">
              Backend &amp; AI Engine Status
            </h2>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              loading={checkingHealth}
              icon={<RefreshCw className="h-3.5 w-3.5" />}
              onClick={probeHealth}
            >
              Refresh
            </Button>
          </div>
          {healthError ? (
            <div className="mt-3 flex items-center gap-2 text-xs text-[#F06B75]">
              <AlertTriangle className="h-4 w-4" />
              Backend server is not reachable. Check <code>VITE_API_BASE_URL</code>.
            </div>
          ) : health ? (
            <div className="mt-3 space-y-2 text-xs text-[#5C576F] dark:text-[#B9B3CE]">
              <div className="flex flex-wrap items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#36CFA3]" />
                <span className="font-mono">API: {health.status.toUpperCase()}</span>
                <Badge tone={health.gemini_configured ? 'confirmed' : 'unclear'}>
                  {health.gemini_configured ? 'Gemini Key Configured' : 'Gemini Key Not Set'}
                </Badge>
                <Badge tone="neutral">Model: {health.gemini_model}</Badge>
                <Badge tone="neutral">DB: {health.database}</Badge>
              </div>
              {!health.gemini_configured && (
                <p className="rounded-xl bg-[#FAF8F4] p-3 text-[#858095] dark:bg-[#11101E]">
                  To enable live Gemini analysis, paste your Gemini API key below (saved directly to{' '}
                  <code>backend/.env</code>) or edit <code>backend/.env</code> manually. API keys
                  are never sent back to or exposed in the browser.
                </p>
              )}
              <form
                onSubmit={handleSaveApiKey}
                className="flex flex-col gap-2 pt-2 sm:flex-row sm:items-center"
              >
                <div className="relative flex-1">
                  <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#858095]" />
                  <input
                    type="password"
                    value={apiKeyInput}
                    onChange={(e) => setApiKeyInput(e.target.value)}
                    placeholder={
                      health.gemini_configured
                        ? 'Replace existing Gemini API key...'
                        : 'Paste Gemini API key from Google AI Studio...'
                    }
                    className="w-full rounded-input border border-[#E8E3EE] bg-white py-2 pl-8 pr-3 text-xs text-[#211E31] focus:border-[#8B5CF6] focus:outline-none dark:border-[#2C2944] dark:bg-[#11101E] dark:text-[#F4F1FB]"
                  />
                </div>
                <Button type="submit" size="sm" loading={savingKey}>
                  Save Key
                </Button>
              </form>
            </div>
          ) : (
            <p className="mt-3 text-xs text-[#858095]">Checking backend health...</p>
          )}
        </Card>

        {/* Appearance & Preferences */}
        <Card>
          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <h2 className="text-base font-semibold text-[#17152D] dark:text-white">
                Appearance &amp; Workspace Preferences
              </h2>
              <p className="mt-0.5 text-xs text-[#858095]">
                Choose your visual theme and default local persistence options.
              </p>
            </div>

            <div>
              <span className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#858095]">
                Theme Appearance
              </span>
              <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {themeOptions.map((opt) => {
                  const Icon = opt.icon;
                  const active = theme === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setTheme(opt.key)}
                      className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition-all ${
                        active
                          ? 'border-[#8B5CF6] bg-[#8B5CF6]/10 shadow-sm'
                          : 'border-[#E8E3EE] bg-[#FAF8F4] hover:border-[#D4CBE0] dark:border-[#2C2944] dark:bg-[#11101E]'
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 ${active ? 'text-[#8B5CF6]' : 'text-[#858095]'}`}
                      />
                      <span className="mt-2 text-xs font-semibold text-[#211E31] dark:text-[#F4F1FB]">
                        {opt.label}
                      </span>
                      <span className="mt-0.5 text-[11px] text-[#858095]">{opt.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#858095]">
                Workspace Label
              </label>
              <input
                type="text"
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
                className="mt-1.5 w-full rounded-input border border-[#E8E3EE] bg-[#FAF8F4] px-3.5 py-2 text-sm focus:border-[#8B5CF6] focus:bg-white focus:outline-none dark:border-[#2C2944] dark:bg-[#11101E]"
              />
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#E8E3EE] p-3.5 text-sm dark:border-[#2C2944]">
              <div>
                <div className="font-medium text-[#211E31] dark:text-[#F4F1FB]">
                  Default to Deterministic Demo Mode
                </div>
                <div className="text-xs text-[#858095]">
                  Useful for local testing when no Gemini API key is configured.
                </div>
              </div>
              <input
                type="checkbox"
                checked={preferDemoMode}
                onChange={(e) => setPreferDemoMode(e.target.checked)}
                className="h-4 w-4 accent-[#8B5CF6]"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#E8E3EE] p-3.5 text-sm dark:border-[#2C2944]">
              <div>
                <div className="font-medium text-[#211E31] dark:text-[#F4F1FB]">
                  Autosave Local Browser History
                </div>
                <div className="text-xs text-[#858095]">
                  Keeps recent analyses and brief edits cached in browser localStorage.
                </div>
              </div>
              <input
                type="checkbox"
                checked={autosave}
                onChange={(e) => setAutosave(e.target.checked)}
                className="h-4 w-4 accent-[#8B5CF6]"
              />
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                icon={<Trash2 className="h-4 w-4" />}
                onClick={() => setConfirmClearOpen(true)}
              >
                Clear Browser Cache
              </Button>
              <Button type="submit" variant="gradient" icon={<Save className="h-4 w-4" />}>
                Save Preferences
              </Button>
            </div>
          </form>
        </Card>
      </div>

      <Dialog
        open={confirmClearOpen}
        title="Clear Local Browser Cache"
        description="This removes cached analyses stored in your browser's localStorage. Records saved in the backend database are unaffected."
        onClose={() => setConfirmClearOpen(false)}
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={() => setConfirmClearOpen(false)}>
            Cancel
          </Button>
          <Button type="button" variant="danger" onClick={clearLocalHistory}>
            Clear Cache
          </Button>
        </div>
      </Dialog>
    </AppShell>
  );
};
