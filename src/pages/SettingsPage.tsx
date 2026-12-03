import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bell,
  Brain,
  CheckCircle2,
  KeyRound,
  Palette,
  RotateCcw,
  Shield,
  ShieldAlert,
} from 'lucide-react';
import { Button, Card, CardContent, CardHeader } from '../components/ui';
import { useSettingsStore } from '../stores/settingsStore';
import type { AiProvider } from '../types';

type SettingsTab = 'provider' | 'theme' | 'notifications' | 'security';

const tabs: Array<{
  id: SettingsTab;
  label: string;
  icon: typeof Brain;
}> = [
  { id: 'provider', label: 'AI provider', icon: KeyRound },
  { id: 'theme', label: 'Theme', icon: Palette },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Shield },
];

function UnavailableFeature({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border-subtle bg-white/[0.02] p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="text-sm font-medium text-text-primary">{title}</p>
        <p className="mt-1 text-sm leading-5 text-text-muted">{description}</p>
      </div>
      <span className="inline-flex w-fit shrink-0 items-center rounded-full border border-warning-amber/20 bg-warning-amber/5 px-2.5 py-1 text-xs font-medium text-warning-amber">
        Not available yet
      </span>
    </div>
  );
}

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('provider');
  const settings = useSettingsStore((state) => state.settings);
  const updateAiProvider = useSettingsStore((state) => state.updateAiProvider);
  const resetSettings = useSettingsStore((state) => state.resetSettings);

  return (
    <div className="mx-auto w-full max-w-5xl p-4 sm:p-6 lg:p-8">
      <motion.header
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 sm:mb-8"
      >
        <h1 className="text-2xl font-bold text-text-primary sm:text-3xl">Settings</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Manage your provider selection and available application preferences.
        </p>
      </motion.header>

      <div className="flex flex-col gap-5 lg:flex-row lg:gap-6">
        <nav
          aria-label="Settings sections"
          className="flex gap-1 overflow-x-auto pb-1 lg:w-56 lg:shrink-0 lg:flex-col lg:overflow-visible"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-pressed={selected}
                className={`flex min-h-11 shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-medium transition-colors sm:px-4 ${
                  selected
                    ? 'bg-accent-blue/10 text-accent-blue'
                    : 'text-text-secondary hover:bg-white/5 hover:text-text-primary'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {tab.label}
              </button>
            );
          })}
        </nav>

        <motion.section
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="min-w-0 flex-1"
        >
          {activeTab === 'provider' && (
            <Card>
              <CardHeader>
                <h2 className="text-base font-semibold text-text-primary">AI provider</h2>
                <p className="mt-1 text-sm text-text-muted">
                  Choose which configured provider the analysis service should use.
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  {(['openai', 'gemini'] as AiProvider[]).map((provider) => {
                    const selected = settings.aiProvider === provider;
                    return (
                      <button
                        key={provider}
                        type="button"
                        onClick={() => updateAiProvider(provider)}
                        aria-pressed={selected}
                        className={`flex min-h-24 items-start gap-3 rounded-xl border p-4 text-left transition-colors ${
                          selected
                            ? 'border-accent-blue/40 bg-accent-blue/10'
                            : 'border-border-subtle bg-white/[0.02] hover:bg-white/[0.05]'
                        }`}
                      >
                        <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          selected ? 'border-accent-blue bg-accent-blue text-white' : 'border-text-muted'
                        }`}>
                          {selected && <CheckCircle2 className="h-4 w-4" />}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold text-text-primary">
                            {provider === 'openai' ? 'OpenAI' : 'Google Gemini'}
                          </span>
                          <span className="mt-1 block text-xs leading-5 text-text-muted">
                            {selected ? 'Selected for new analyses' : 'Use this provider for new analyses'}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-xl border border-border-subtle bg-white/[0.02] p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <Brain className="h-4 w-4 text-accent-blue" />
                    <h3 className="text-sm font-semibold text-text-primary">API credentials</h3>
                  </div>
                  <p className="text-sm leading-6 text-text-secondary">
                    Provider credentials are stored as Supabase Edge Function secrets. They are
                    never entered or exposed in this browser. Selecting a provider does not verify
                    that its secret is configured or that the provider is currently responding.
                  </p>
                </div>
                <p className="text-xs leading-5 text-text-muted">
                  Your provider preference is saved locally in this browser for the signed-in account.
                  It is not synced across devices.
                </p>
              </CardContent>
            </Card>
          )}

          {activeTab === 'theme' && (
            <Card>
              <CardHeader>
                <h2 className="text-base font-semibold text-text-primary">Appearance</h2>
                <p className="mt-1 text-sm text-text-muted">Available interface theme.</p>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3 rounded-xl border border-accent-blue/20 bg-accent-blue/5 p-4">
                  <Palette className="h-5 w-5 shrink-0 text-accent-blue" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-text-primary">Dark theme</p>
                    <p className="mt-1 text-xs text-text-muted">
                      Active. Additional themes are not available in this release.
                    </p>
                  </div>
                  <span className="ml-auto shrink-0 text-xs font-medium text-accent-blue">Active</span>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'notifications' && (
            <Card>
              <CardHeader>
                <h2 className="text-base font-semibold text-text-primary">Notifications</h2>
                <p className="mt-1 text-sm text-text-muted">
                  Notification delivery is not connected yet. No notification switches are shown as active until delivery works.
                </p>
              </CardHeader>
              <CardContent className="space-y-3">
                <UnavailableFeature
                  title="Email alerts"
                  description="Email delivery for completed analyses and threat alerts has not been implemented."
                />
                <UnavailableFeature
                  title="Browser push notifications"
                  description="Push permission, subscription management, and server delivery are not implemented."
                />
                <UnavailableFeature
                  title="Weekly reports"
                  description="A scheduled report generator and delivery workflow are not configured."
                />
                <UnavailableFeature
                  title="Critical-threat filtering"
                  description="There is no active notification pipeline in which to apply this filter."
                />
              </CardContent>
            </Card>
          )}

          {activeTab === 'security' && (
            <Card>
              <CardHeader>
                <h2 className="text-base font-semibold text-text-primary">Security controls</h2>
                <p className="mt-1 text-sm text-text-muted">
                  These controls must be enforced by the application or server. They are not presented as active until that enforcement exists.
                </p>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="mb-2 flex items-start gap-3 rounded-xl border border-warning-amber/20 bg-warning-amber/5 p-4">
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-warning-amber" />
                  <p className="text-sm leading-6 text-text-secondary">
                    Your account data is protected by Supabase authentication and database access
                    policies. The options below are not currently enforced security controls.
                  </p>
                </div>
                <UnavailableFeature
                  title="Automatic high-risk blocking"
                  description="No browser, email, or network blocking integration is connected."
                />
                <UnavailableFeature
                  title="Confirmation before analysis"
                  description="The Scan Centre does not currently request confirmation based on this preference."
                />
                <UnavailableFeature
                  title="Analysis-history control"
                  description="Completed analyses are saved to your account history; this preference does not disable persistence."
                />
                <div className="border-t border-border-subtle pt-4">
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={resetSettings}
                    icon={<RotateCcw className="h-4 w-4" />}
                  >
                    Reset provider preference
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </motion.section>
      </div>
    </div>
  );
          }
