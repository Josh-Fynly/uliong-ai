
import { useState, type FormEvent, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import {
  Bell, Brain, CheckCircle2, Eye, EyeOff, KeyRound, LockKeyhole,
  Mail, Palette, RotateCcw, Shield, ShieldAlert,
} from 'lucide-react';
import { Button, Card, CardContent, CardHeader } from '../components/ui';
import { useSettingsStore } from '../stores/settingsStore';
import { useAuthStore } from '../stores/authStore';
import type { AiProvider } from '../types';

type Tab = 'provider' | 'theme' | 'notifications' | 'security';

const tabs: { id: Tab; label: string; icon: typeof Brain }[] = [
  { id: 'provider', label: 'AI provider', icon: KeyRound },
  { id: 'theme', label: 'Theme', icon: Palette },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Shield },
];

function Notice({ children, warning = false }: {
  children: ReactNode;
  warning?: boolean;
}) {
  return (
    <div className={`rounded-xl border p-3 text-sm ${
      warning
        ? 'border-warning-amber/20 bg-warning-amber/5 text-warning-amber'
        : 'border-border-subtle bg-white/[0.02] text-text-secondary'
    }`}>
      {children}
    </div>
  );
}

function Unavailable({ title, description }: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border-subtle bg-white/[0.02] p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-medium text-text-primary">{title}</p>
        <p className="mt-1 text-sm text-text-muted">{description}</p>
      </div>
      <span className="w-fit shrink-0 rounded-full border border-warning-amber/20 bg-warning-amber/5 px-2.5 py-1 text-xs text-warning-amber">
        Not available yet
      </span>
    </div>
  );
}

function PasswordField({ id, label, value, onChange, autoComplete, minLength }: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  minLength?: number;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <label className="block" htmlFor={id}>
      <span className="mb-1.5 block text-sm font-medium text-text-secondary">
        {label}
      </span>
      <span className="relative block">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          minLength={minLength}
          required
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={label}
          className="w-full rounded-xl border border-border-subtle bg-bg-secondary px-4 py-3 pr-12 text-sm text-text-primary focus:border-accent-blue focus:outline-none"
        />
        <button
          type="button"
          onClick={() => setVisible(v => !v)}
          aria-label={visible ? `Hide ${label}` : `Show ${label}`}
          className="absolute inset-y-0 right-3 text-text-muted"
        >
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </span>
    </label>
  );
}

export function SettingsPage() {
  const [tab, setTab] = useState<Tab>('provider');

  const settings = useSettingsStore(s => s.settings);
  const updateAiProvider = useSettingsStore(s => s.updateAiProvider);
  const resetSettings = useSettingsStore(s => s.resetSettings);

  const user = useAuthStore(s => s.user);
  const loading = useAuthStore(s => s.isLoading);
  const authError = useAuthStore(s => s.error);
  const clearError = useAuthStore(s => s.clearError);
  const requestVerification = useAuthStore(s => s.requestPasswordChangeVerification);
  const changePassword = useAuthStore(s => s.changePassword);

  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [code, setCode] = useState('');
  const [requested, setRequested] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const sendCode = async () => {
    setError('');
    setNotice('');
    clearError();

    if (await requestVerification()) {
      setRequested(true);
      setNotice('Verification code sent. Check your registered email.');
    } else {
      setError(
        useAuthStore.getState().error ||
        'Could not send verification code.'
      );
    }
  };

  const submitPassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setNotice('');
    clearError();

    if (next.length < 8) {
      setError('Your new password must contain at least 8 characters.');
      return;
    }

    if (next !== confirm) {
      setError('The new passwords do not match.');
      return;
    }

    if (!code.trim()) {
      setError('Enter the verification code sent to your email.');
      return;
    }

    const success = await changePassword(current, next, code.trim());

    if (!success) {
      setError(
        useAuthStore.getState().error ||
        'Password update failed. Check your details.'
      );
      return;
    }

    setCurrent('');
    setNext('');
    setConfirm('');
    setCode('');
    setRequested(false);
    setNotice('Your password has been changed successfully.');
  };

  return (
    <div className="mx-auto w-full max-w-5xl p-4 sm:p-6 lg:p-8">
      <motion.header
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-2xl font-bold text-text-primary sm:text-3xl">
          Settings
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Manage your provider selection and application preferences.
        </p>
      </motion.header>

      <div className="flex flex-col gap-5 lg:flex-row">
        <nav
          aria-label="Settings sections"
          className="flex gap-1 overflow-x-auto pb-1 lg:w-56 lg:flex-col"
        >
          {tabs.map(item => {
            const Icon = item.icon;
            const active = tab === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                aria-pressed={active}
                className={`flex min-h-11 shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-sm ${
                  active
                    ? 'bg-accent-blue/10 text-accent-blue'
                    : 'text-text-secondary hover:bg-white/5'
                }`}
              >
                <Icon size={17} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <motion.section
          key={tab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="min-w-0 flex-1"
        >
          {tab === 'provider' && (
            <Card>
              <CardHeader>
                <h2 className="font-semibold text-text-primary">AI provider</h2>
                <p className="text-sm text-text-muted">
                  Choose the provider for new analyses.
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  {(['openai', 'gemini'] as AiProvider[]).map(provider => {
                    const active = settings.aiProvider === provider;

                    return (
                      <button
                        key={provider}
                        type="button"
                        onClick={() => updateAiProvider(provider)}
                        aria-pressed={active}
                        className={`flex min-h-20 items-center gap-3 rounded-xl border p-4 text-left ${
                          active
                            ? 'border-accent-blue/40 bg-accent-blue/10'
                            : 'border-border-subtle bg-white/[0.02]'
                        }`}
                      >
                        <CheckCircle2
                          size={19}
                          className={active ? 'text-accent-blue' : 'text-text-muted'}
                        />
                        <span className="text-sm font-semibold text-text-primary">
                          {provider === 'openai' ? 'OpenAI' : 'Google Gemini'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <Notice>
                  API credentials are stored as Supabase Edge Function secrets.
                  They are not entered or exposed in this browser. Provider
                  selection does not verify that the provider is configured
                  or responding.
                </Notice>

                <p className="text-xs text-text-muted">
                  Your provider preference is saved locally for this account
                  and browser. It is not synced across devices.
                </p>
              </CardContent>
            </Card>
          )}

          {tab === 'theme' && (
            <Card>
              <CardHeader>
                <h2 className="font-semibold text-text-primary">Appearance</h2>
              </CardHeader>
              <CardContent>
                <Notice>
                  <Palette className="mr-2 inline" size={17} />
                  Dark theme is active. Additional themes are not available yet.
                </Notice>
              </CardContent>
            </Card>
          )}

          {tab === 'notifications' && (
            <Card>
              <CardHeader>
                <h2 className="font-semibold text-text-primary">Notifications</h2>
                <p className="text-sm text-text-muted">
                  Notification delivery is not connected yet.
                </p>
              </CardHeader>
              <CardContent className="space-y-3">
                <Unavailable
                  title="Email alerts"
                  description="Email delivery for completed analyses and threat alerts is not implemented."
                />
                <Unavailable
                  title="Browser push notifications"
                  description="Push subscriptions and server delivery are not implemented."
                />
                <Unavailable
                  title="Weekly reports"
                  description="Scheduled report generation and delivery are not configured."
                />
                <Unavailable
                  title="Critical-threat filtering"
                  description="There is no active notification pipeline for this filter."
                />
              </CardContent>
            </Card>
          )}

          {tab === 'security' && (
            <div className="space-y-5">
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <LockKeyhole className="text-accent-blue" size={20} />
                    <h2 className="font-semibold text-text-primary">
                      Password & account security
                    </h2>
                  </div>
                  <p className="text-sm text-text-muted">
                    Change your password using your current password and an
                    email verification code.
                  </p>
                </CardHeader>

                <CardContent className="space-y-4">
                  <Notice>
                    <Mail className="mr-2 inline" size={17} />
                    Verification email: {user?.email ?? 'Unavailable'}
                  </Notice>

                  <p className="text-sm text-text-secondary">
                    Request a verification code first. Supabase will send it
                    to your registered email address.
                  </p>

                  <Button
                    onClick={sendCode}
                    disabled={loading || !user?.email}
                    size="md"
                  >
                    {loading
                      ? 'Sending code…'
                      : requested
                        ? 'Send another code'
                        : 'Send verification code'}
                  </Button>

                  {requested && (
                    <form onSubmit={submitPassword} className="space-y-4">
                      <PasswordField
                        id="current-password"
                        label="Current password"
                        value={current}
                        onChange={setCurrent}
                        autoComplete="current-password"
                      />

                      <PasswordField
                        id="new-password"
                        label="New password"
                        value={next}
                        onChange={setNext}
                        autoComplete="new-password"
                        minLength={8}
                      />

                      <PasswordField
                        id="confirm-password"
                        label="Confirm new password"
                        value={confirm}
                        onChange={setConfirm}
                        autoComplete="new-password"
                        minLength={8}
                      />

                      <label className="block">
                        <span className="mb-1.5 block text-sm font-medium text-text-secondary">
                          Email verification code
                        </span>
                        <input
                          type="text"
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          required
                          value={code}
                          onChange={e => setCode(e.target.value.replace(/\s/g, ''))}
                          placeholder="Enter the code from your email"
                          className="w-full rounded-xl border border-border-subtle bg-bg-secondary px-4 py-3 text-sm text-text-primary focus:border-accent-blue focus:outline-none"
                        />
                      </label>

                      <p className="text-xs text-text-muted">
                        Your new password must contain at least 8 characters.
                      </p>

                      <Button
                        type="submit"
                        disabled={loading}
                        className="w-full"
                      >
                        {loading ? 'Updating password…' : 'Update password'}
                      </Button>
                    </form>
                  )}

                  {(error || authError) && (
                    <p
                      role="alert"
                      className="rounded-lg border border-danger-red/30 bg-danger-red/10 p-3 text-sm text-danger-red"
                    >
                      {error || authError}
                    </p>
                  )}

                  {notice && (
                    <p
                      role="status"
                      className="rounded-lg border border-success-emerald/30 bg-success-emerald/10 p-3 text-sm text-success-emerald"
                    >
                      {notice}
                    </p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <h2 className="font-semibold text-text-primary">
                    Other security controls
                  </h2>
                  <p className="text-sm text-text-muted">
                    These features are not currently enforced by the application.
                  </p>
                </CardHeader>

                <CardContent className="space-y-3">
                  <Notice warning>
                    <ShieldAlert className="mr-2 inline" size={17} />
                    Account data is protected by Supabase authentication and
                    database access policies.
                  </Notice>

                  <Unavailable
                    title="Automatic high-risk blocking"
                    description="No browser, email, or network blocking integration is connected."
                  />
                  <Unavailable
                    title="Confirmation before analysis"
                    description="The Scan Centre does not currently enforce this preference."
                  />
                  <Unavailable
                    title="Analysis-history control"
                    description="Completed analyses are saved to account history."
                  />

                  <div className="border-t border-border-subtle pt-4">
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={resetSettings}
                    >
                      <RotateCcw className="mr-2 inline" size={15} />
                      Reset provider preference
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </motion.section>
      </div>
    </div>
  );
                  }
