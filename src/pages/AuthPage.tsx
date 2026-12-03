import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Shield,
  LoaderCircle,
  MailCheck,
  KeyRound,
} from 'lucide-react';
import { useAuthStore } from '../stores/authStore';

type AuthMode = 'signup' | 'signin' | 'forgot' | 'recovery';

function PasswordInput({
  id,
  label,
  value,
  onChange,
  autoComplete,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  placeholder: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <label className="block" htmlFor={id}>
      <span className="mb-1.5 block text-sm font-medium text-text-secondary">{label}</span>
      <span className="relative block">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          required
          minLength={8}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="w-full rounded-xl border border-border-subtle bg-bg-secondary px-4 py-3 pr-12 text-sm text-text-primary placeholder:text-text-muted focus:border-accent-blue focus:outline-none"
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={visible}
          className="absolute inset-y-0 right-3 inline-flex items-center text-text-muted hover:text-text-primary"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </span>
    </label>
  );
}

export function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const initialMode = (location.state as { mode?: AuthMode } | null)?.mode;
  const [mode, setMode] = useState<AuthMode>(initialMode === 'signin' ? 'signin' : 'signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState('');
  const [notice, setNotice] = useState('');

  const user = useAuthStore((state) => state.user);
  const isLoading = useAuthStore((state) => state.isLoading);
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const isPasswordRecovery = useAuthStore((state) => state.isPasswordRecovery);
  const authError = useAuthStore((state) => state.error);
  const signIn = useAuthStore((state) => state.signIn);
  const signUp = useAuthStore((state) => state.signUp);
  const requestPasswordReset = useAuthStore((state) => state.requestPasswordReset);
  const updatePassword = useAuthStore((state) => state.updatePassword);
  const clearError = useAuthStore((state) => state.clearError);

  const requestedPath = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
  const destination = requestedPath && requestedPath.startsWith('/') ? requestedPath : '/dashboard';

  useEffect(() => {
    if (isPasswordRecovery) {
      setMode('recovery');
      setLocalError('');
      setNotice('');
    }
  }, [isPasswordRecovery]);

  useEffect(() => {
    if (isInitialized && user && !isPasswordRecovery && mode !== 'forgot') {
      navigate(destination, { replace: true });
    }
  }, [destination, isInitialized, isPasswordRecovery, mode, navigate, user]);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setPassword('');
    setConfirmPassword('');
    setLocalError('');
    setNotice('');
    clearError();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLocalError('');
    setNotice('');
    clearError();

    const normalizedEmail = email.trim();

    if (mode !== 'recovery' && !normalizedEmail) {
      setLocalError('Enter your email address.');
      return;
    }

    if (mode === 'forgot') {
      const success = await requestPasswordReset(normalizedEmail);
      if (success) {
        setNotice('If an account exists for this email, a password-reset link has been sent. Check your inbox and spam folder.');
      }
      return;
    }

    if (mode === 'recovery') {
      if (password.length < 8) {
        setLocalError('Your new password must contain at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setLocalError('The passwords do not match.');
        return;
      }

      const success = await updatePassword(password);
      if (success) {
        setPassword('');
        setConfirmPassword('');
        setNotice('Your password has been updated. You can now continue to your account.');
        setMode('signin');
        navigate('/dashboard', { replace: true });
      }
      return;
    }

    if (mode === 'signup') {
      if (password.length < 8) {
        setLocalError('Your password must contain at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setLocalError('The passwords do not match.');
        return;
      }

      const result = await signUp(normalizedEmail, password);
      if (!result.success) return;

      if (result.requiresEmailConfirmation) {
        setNotice('Your account has been created. Check your inbox for the confirmation link. After confirming your email, return here and sign in.');
        setMode('signin');
        setPassword('');
        setConfirmPassword('');
      } else {
        navigate(destination, { replace: true });
      }
      return;
    }

    const success = await signIn(normalizedEmail, password);
    if (success) navigate(destination, { replace: true });
  };

  if (!isInitialized) {
    return (
      <main className="min-h-screen grid place-items-center bg-bg-primary text-text-secondary">
        <div className="flex items-center gap-3">
          <LoaderCircle className="h-5 w-5 animate-spin" />
          Restoring your session…
        </div>
      </main>
    );
  }

  const isRecovery = mode === 'recovery';
  const isForgot = mode === 'forgot';
  const isSignup = mode === 'signup';

  return (
    <main className="min-h-screen bg-dot-grid-glow flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-7 inline-flex items-center gap-2 text-sm text-text-muted hover:text-text-primary">
          <ArrowLeft className="h-4 w-4" /> Back to ULIONG
        </Link>

        <section className="glass p-6 sm:p-8">
          <div className="mb-7 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-blue/15">
              {isForgot || isRecovery
                ? <KeyRound className="h-6 w-6 text-accent-blue" />
                : <Shield className="h-6 w-6 text-accent-blue" />}
            </div>
            <h1 className="text-2xl font-bold text-text-primary">
              {isSignup ? 'Create your account'
                : isForgot ? 'Reset your password'
                : isRecovery ? 'Choose a new password'
                : 'Sign in to ULIONG'}
            </h1>
            <p className="mt-2 text-sm text-text-secondary">
              {isSignup
                ? 'Create an account to analyse content and keep your private history.'
                : isForgot
                  ? 'Enter your account email and we’ll send you a secure reset link.'
                  : isRecovery
                    ? 'Choose a strong new password for your account.'
                    : 'Sign in to continue to your analysis workspace.'}
            </p>
          </div>

          {!isForgot && !isRecovery && (
            <div className="mb-6 grid grid-cols-2 rounded-xl border border-border-subtle bg-bg-secondary p-1">
              <button
                type="button"
                onClick={() => switchMode('signup')}
                aria-pressed={isSignup}
                className={`rounded-lg px-3 py-2 text-sm font-medium ${isSignup ? 'bg-accent-blue text-white' : 'text-text-muted hover:text-text-primary'}`}
              >
                Create account
              </button>
              <button
                type="button"
                onClick={() => switchMode('signin')}
                aria-pressed={mode === 'signin'}
                className={`rounded-lg px-3 py-2 text-sm font-medium ${mode === 'signin' ? 'bg-accent-blue text-white' : 'text-text-muted hover:text-text-primary'}`}
              >
                Sign in
              </button>
            </div>
          )}

          {notice && (
            <p role="status" className="mb-4 flex items-start gap-2 rounded-lg border border-success-emerald/30 bg-success-emerald/10 px-3 py-2 text-sm text-success-emerald">
              <MailCheck className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{notice}</span>
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isRecovery && (
              <label className="block" htmlFor="auth-email">
                <span className="mb-1.5 block text-sm font-medium text-text-secondary">Email address</span>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-border-subtle bg-bg-secondary px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:border-accent-blue focus:outline-none"
                />
              </label>
            )}

            {!isForgot && (
              <PasswordInput
                id="auth-password"
                label={isRecovery ? 'New password' : 'Password'}
                value={password}
                onChange={setPassword}
                autoComplete={isRecovery ? 'new-password' : isSignup ? 'new-password' : 'current-password'}
                placeholder={isRecovery || isSignup ? 'At least 8 characters' : 'Your password'}
              />
            )}

            {(isSignup || isRecovery) && (
              <PasswordInput
                id="auth-confirm-password"
                label="Confirm password"
                value={confirmPassword}
                onChange={setConfirmPassword}
                autoComplete="new-password"
                placeholder="Re-enter your password"
              />
            )}

            {(localError || authError) && (
              <p role="alert" className="rounded-lg border border-danger-red/30 bg-danger-red/10 px-3 py-2 text-sm text-danger-red">
                {localError || authError}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent-blue px-4 py-3 text-sm font-semibold text-white transition hover:bg-accent-blue/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading && <LoaderCircle className="h-4 w-4 animate-spin" />}
              {isLoading ? 'Please wait…'
                : isSignup ? 'Create account'
                : isForgot ? 'Send reset link'
                : isRecovery ? 'Update password'
                : 'Sign in'}
            </button>
          </form>

          {mode === 'signin' && (
            <button
              type="button"
              onClick={() => switchMode('forgot')}
              className="mt-4 w-full text-center text-sm font-medium text-accent-blue hover:underline"
            >
              Forgot password?
            </button>
          )}

          {(isForgot || isRecovery) && (
            <button
              type="button"
              onClick={() => switchMode('signin')}
              className="mt-4 w-full text-center text-sm font-medium text-accent-blue hover:underline"
            >
              Back to sign in
            </button>
          )}

          <p className="mt-6 text-center text-xs leading-relaxed text-text-muted">
            Your analyses are associated with your account. ULIONG will never ask you to share your password.
          </p>
        </section>
      </div>
    </main>
  );
    }
                  
