import { create } from 'zustand';
import type { AiProvider, Settings } from '../types';
import { DEFAULT_SETTINGS } from '../types';

interface SettingsState {
  settings: Settings;
  userId: string | null;
  loadSettingsForUser: (userId: string | null) => void;
  updateAiProvider: (provider: AiProvider) => void;
  updateNotification: (
    key: keyof Settings['notifications'],
    value: boolean
  ) => void;
  updateSecurity: (
    key: keyof Settings['security'],
    value: boolean | string[]
  ) => void;
  resetSettings: () => void;
}

function settingsStorageKey(userId: string): string {
  return `uliong-settings:${userId}`;
}

function sanitizeSettings(value: unknown): Settings {
  if (!value || typeof value !== 'object') return DEFAULT_SETTINGS;

  const stored = value as Partial<Settings>;
  const notifications = stored.notifications ?? DEFAULT_SETTINGS.notifications;
  const security = stored.security ?? DEFAULT_SETTINGS.security;

  return {
    aiProvider:
      stored.aiProvider === 'gemini' || stored.aiProvider === 'openai'
        ? stored.aiProvider
        : DEFAULT_SETTINGS.aiProvider,
    theme: 'dark',
    notifications: {
      emailAlerts:
        typeof notifications.emailAlerts === 'boolean'
          ? notifications.emailAlerts
          : DEFAULT_SETTINGS.notifications.emailAlerts,
      pushNotifications:
        typeof notifications.pushNotifications === 'boolean'
          ? notifications.pushNotifications
          : DEFAULT_SETTINGS.notifications.pushNotifications,
      weeklyReport:
        typeof notifications.weeklyReport === 'boolean'
          ? notifications.weeklyReport
          : DEFAULT_SETTINGS.notifications.weeklyReport,
      criticalThreatsOnly:
        typeof notifications.criticalThreatsOnly === 'boolean'
          ? notifications.criticalThreatsOnly
          : DEFAULT_SETTINGS.notifications.criticalThreatsOnly,
    },
    security: {
      autoBlockHighRisk:
        typeof security.autoBlockHighRisk === 'boolean'
          ? security.autoBlockHighRisk
          : DEFAULT_SETTINGS.security.autoBlockHighRisk,
      requireConfirmation:
        typeof security.requireConfirmation === 'boolean'
          ? security.requireConfirmation
          : DEFAULT_SETTINGS.security.requireConfirmation,
      logAllAnalyses:
        typeof security.logAllAnalyses === 'boolean'
          ? security.logAllAnalyses
          : DEFAULT_SETTINGS.security.logAllAnalyses,
      ipWhitelist: Array.isArray(security.ipWhitelist)
        ? security.ipWhitelist.filter(
            (entry): entry is string => typeof entry === 'string'
          )
        : DEFAULT_SETTINGS.security.ipWhitelist,
    },
  };
}

function readUserSettings(userId: string): Settings {
  try {
    const raw = window.localStorage.getItem(settingsStorageKey(userId));
    if (!raw) return DEFAULT_SETTINGS;
    const parsed: unknown = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === 'object' &&
      'settings' in parsed
    ) {
      return sanitizeSettings((parsed as { settings: unknown }).settings);
    }
    return sanitizeSettings(parsed);
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function writeUserSettings(userId: string | null, settings: Settings): void {
  if (!userId) return;

  try {
    window.localStorage.setItem(
      settingsStorageKey(userId),
      JSON.stringify({ settings, version: 3 })
    );
  } catch {
    // Settings remain usable for the current session if browser storage is unavailable.
  }
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  userId: null,

  loadSettingsForUser: (userId) => {
    if (get().userId === userId) return;

    const settings = userId ? readUserSettings(userId) : DEFAULT_SETTINGS;
    set({ userId, settings });
  },

  updateAiProvider: (provider) =>
    set((state) => {
      const settings = { ...state.settings, aiProvider: provider };
      writeUserSettings(state.userId, settings);
      return { settings };
    }),

  updateNotification: (key, value) =>
    set((state) => {
      const settings = {
        ...state.settings,
        notifications: {
          ...state.settings.notifications,
          [key]: value,
        },
      };
      writeUserSettings(state.userId, settings);
      return { settings };
    }),

  updateSecurity: (key, value) =>
    set((state) => {
      const settings = {
        ...state.settings,
        security: {
          ...state.settings.security,
          [key]: value,
        },
      };
      writeUserSettings(state.userId, settings);
      return { settings };
    }),

  resetSettings: () =>
    set((state) => {
      writeUserSettings(state.userId, DEFAULT_SETTINGS);
      return { settings: DEFAULT_SETTINGS };
    }),
}));
      
