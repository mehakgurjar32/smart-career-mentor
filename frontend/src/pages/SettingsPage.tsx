import React, { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { 
  Settings as SettingsIcon, Sun, Moon, Monitor, 
  Bell, Shield, KeyRound, Trash2, CheckCircle2 
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { useNavigate } from 'react-router-dom';

export const SettingsPage: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [emailNotifications, setEmailNotifications] = useState(true);
  const [privacyLevel, setPrivacyLevel] = useState('standard');
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  useEffect(() => {
    api.getPreferences().then(res => {
      setEmailNotifications(res.email_notifications);
      setPrivacyLevel(res.privacy_level);
    }).catch(() => {});
  }, []);

  const handleSavePreferences = async () => {
    try {
      await api.updatePreferences({
        theme,
        email_notifications: emailNotifications,
        privacy_level: privacyLevel
      });
      setSaveMsg('Preferences saved successfully.');
      setTimeout(() => setSaveMsg(null), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteAccount = async () => {
    if (window.confirm('Are you certain you want to permanently delete your account and all associated data? This action cannot be reversed.')) {
      try {
        await api.deleteAccount();
        logout();
        navigate('/');
      } catch (err: any) {
        alert(err.message || 'Failed to delete account.');
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg dark:bg-dark-bg text-brand-text dark:text-dark-text transition-colors">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-6 md:p-8 space-y-6 max-w-4xl mx-auto w-full">
          <div className="pb-4 border-b border-brand-border dark:border-dark-border">
            <h1 className="text-xl sm:text-2xl font-bold text-brand-primary dark:text-dark-text flex items-center gap-2">
              <SettingsIcon className="w-5 h-5 text-brand-secondary dark:text-dark-accentBlue" />
              Settings & Preferences
            </h1>
            <p className="text-xs text-brand-textMuted dark:text-dark-textMuted mt-0.5">
              Customize appearance themes, notification preferences, and privacy controls.
            </p>
          </div>

          {saveMsg && (
            <div className="p-3 rounded-md bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{saveMsg}</span>
            </div>
          )}

          {/* Theme Customization */}
          <div className="p-6 bg-white dark:bg-dark-card rounded-xl border border-brand-border dark:border-dark-border shadow-subtle space-y-4">
            <h3 className="text-sm font-semibold text-brand-text dark:text-dark-text pb-2 border-b border-brand-border dark:border-dark-border">
              Theme & Appearance
            </h3>

            <p className="text-xs text-brand-textMuted dark:text-dark-textMuted">
              Select your interface color scheme. Your choice is instantly applied across all pages and saved in your account preferences.
            </p>

            <div className="grid grid-cols-3 gap-4 max-w-md pt-1">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`p-3.5 rounded-lg border flex flex-col items-center gap-2 text-xs font-medium transition ${
                  theme === 'light'
                    ? 'border-brand-primary dark:border-dark-accentBlue bg-brand-lightblue dark:bg-dark-bg font-semibold text-brand-primary dark:text-dark-accentBlue shadow-subtle'
                    : 'border-brand-border dark:border-dark-border text-brand-text dark:text-dark-text hover:bg-slate-50 dark:hover:bg-dark-bg'
                }`}
              >
                <Sun className="w-5 h-5" />
                <span>Light</span>
              </button>

              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`p-3.5 rounded-lg border flex flex-col items-center gap-2 text-xs font-medium transition ${
                  theme === 'dark'
                    ? 'border-brand-primary dark:border-dark-accentBlue bg-brand-lightblue dark:bg-dark-bg font-semibold text-brand-primary dark:text-dark-accentBlue shadow-subtle'
                    : 'border-brand-border dark:border-dark-border text-brand-text dark:text-dark-text hover:bg-slate-50 dark:hover:bg-dark-bg'
                }`}
              >
                <Moon className="w-5 h-5" />
                <span>Dark</span>
              </button>

              <button
                type="button"
                onClick={() => setTheme('system')}
                className={`p-3.5 rounded-lg border flex flex-col items-center gap-2 text-xs font-medium transition ${
                  theme === 'system'
                    ? 'border-brand-primary dark:border-dark-accentBlue bg-brand-lightblue dark:bg-dark-bg font-semibold text-brand-primary dark:text-dark-accentBlue shadow-subtle'
                    : 'border-brand-border dark:border-dark-border text-brand-text dark:text-dark-text hover:bg-slate-50 dark:hover:bg-dark-bg'
                }`}
              >
                <Monitor className="w-5 h-5" />
                <span>System</span>
              </button>
            </div>
          </div>

          {/* Notifications & Privacy */}
          <div className="p-6 bg-white dark:bg-dark-card rounded-xl border border-brand-border dark:border-dark-border shadow-subtle space-y-4">
            <h3 className="text-sm font-semibold text-brand-text dark:text-dark-text pb-2 border-b border-brand-border dark:border-dark-border flex items-center gap-2">
              <Bell className="w-4 h-4 text-brand-secondary dark:text-dark-accentBlue" />
              Notifications & Privacy
            </h3>

            <div className="space-y-4 max-w-lg text-xs">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-brand-text dark:text-dark-text">Email Notifications</div>
                  <div className="text-[11px] text-brand-textMuted dark:text-dark-textMuted">
                    Receive milestone reminders and roadmap updates.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={emailNotifications}
                  onChange={(e) => setEmailNotifications(e.target.checked)}
                  className="h-4 w-4 rounded border-brand-border text-brand-primary"
                />
              </div>

              <div className="pt-2">
                <label className="block font-medium text-brand-text dark:text-dark-text mb-1">
                  Profile Privacy Level
                </label>
                <select
                  value={privacyLevel}
                  onChange={(e) => setPrivacyLevel(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-md border border-brand-border dark:border-dark-border bg-white dark:bg-dark-bg text-brand-text dark:text-dark-text"
                >
                  <option value="standard">Standard (Private by default, strictly isolated per user)</option>
                  <option value="private">Strictly Confidential (No anonymized analytics telemetry)</option>
                </select>
              </div>

              <div className="pt-3">
                <button
                  type="button"
                  onClick={handleSavePreferences}
                  className="px-4 py-2 text-xs font-semibold text-white bg-brand-primary hover:bg-brand-secondary dark:bg-brand-secondary rounded-md shadow-subtle transition"
                >
                  Save Settings
                </button>
              </div>
            </div>
          </div>

          {/* Account Deletion */}
          <div className="p-6 bg-rose-50/50 dark:bg-rose-950/20 rounded-xl border border-rose-200 dark:border-rose-900 shadow-subtle space-y-3">
            <h3 className="text-sm font-semibold text-rose-900 dark:text-rose-300">
              Permanent Account Eradication
            </h3>
            <p className="text-xs text-rose-700 dark:text-rose-400">
              Permanently delete all profile records, resumes, roadmaps, and simulation scenarios.
            </p>
            <button
              type="button"
              onClick={handleDeleteAccount}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-md transition"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete Account
            </button>
          </div>

        </main>
      </div>
    </div>
  );
};
