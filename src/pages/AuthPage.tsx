import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Shield, LoaderCircle } from 'lucide-react';
import { useAuthStore } from '../stores/authStore';

type AuthMode = 'signup' | 'signin';

export function AuthPage() {
  const location = useLocation();
  const initialMode = (location.state as { mode?: AuthMode } | null)?.mode;
  const [mode, setMode] = useState<AuthMode>(initialMode === 'signin' ? 'signin' : 'signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');
  const [notice, setNotice] = useState('');

  const user = useAuthStore((state) => state.user);
  const isLoading = useAuthStore((state) => state.isLoading);
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const authError = useAuthStore((state) => state.error);
  const signIn = useAuthStore((state) => state.signIn);
  const signUp = useAuthStore((state) => state.signUp);
  const clearError = useAuthStore((state) => state.clearError);

  const navigate = useNavigate();
  const requestedPath = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
  const destination = requestedPath && requestedPath.startsWith('/') ? requestedPath : '/dashboard';

  useEffect(() => {
    if (isInitialized && user) navigate(destination, { replace: true });
  }, [destination, isInitialized, navigate, user]);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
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
    if (!normalizedEmail) {
      setLocalError('Enter your email address.');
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

      try {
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
      } catch {
        setLocalError('The account request could not be completed. Check your connection and try again.');
      }
      return;
    }

    try {
      const success = await signIn(normalizedEmail, password);
      if (success) navigate(destination, { replace: true });
    } catch {
      setLocalError('The sign-in request could not be completed. Check your connection and try again.');
    }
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

  return (
    <main className="min-h-screen bg-dot-grid-glow flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-7 inline-flex items-center gap-2 text-sm text-text-muted hover:text-text-primary">
          <ArrowLeft className="h-4 w-4" /> Back to ULIONG
        </Link>

        <section className="glass p-6 sm:p-8">
          <div className="mb-7 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-blue/15">
              <Shield className="h-6 w-6 text-accent-blue" />
            </div>
            <h1 className="text-2xl font-bold text-text-primary">
              {mode === 'signup' ? 'Create your account' : 'Sign in to ULIONG'}
            </h1>
            <p className="mt-2 text-sm text-text-secondary">
              {mode === 'signup'
                ? 'Create an account to analyse content and keep your private history.'
                : 'Sign in to continue to your analysis workspace.'}
            </p>
          </div>

          <div className="mb-6 grid grid-cols-2 rounded-xl border border-border-subtle bg-bg-secondary p-1">
            <button
              type="button"
              onClick={() => switchMode('signup')}
              aria-pressed={mode === 'signup'}
              className={`rounded-lg px-3 py-2 text-sm font-medium ${mode === 'signup' ? 'bg-accent-blue text-white' : 'text-text-muted hover:text-text-primary'}`}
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

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-text-secondary">Email address</span>
              <input
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-border-subtle bg-bg-secondary px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:border-accent-blue focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-text-secondary">Password</span>
              <span className="relative block">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={mode === 'signup' ? 'At least 8 characters' : 'Your password'}
                  className="w-full rounded-xl border border-border-subtle bg-bg-secondary px-4 py-3 pr-12 text-sm text-text-primary placeholder:text-text-muted focus:border-accent-blue focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-3 text-text-muted hover:text-text-primary"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </span>
            </label>

            {mode === 'signup' && (
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-text-secondary">Confirm password</span>
                <input
                  type="password"
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Re-enter your password"
                  className="w-full rounded-xl border border-border-subtle bg-bg-secondary px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:border-accent-blue focus:outline-none"
                />
              </label>
            )}

            {(localError || authError) && (
              <p role="alert" className="rounded-lg border border-danger-red/30 bg-danger-red/10 px-3 py-2 text-sm text-danger-red">
                {localError || authError}
              </p>
            )}
            {notice && (
              <p role="status" className="rounded-lg border border-success-emerald/30 bg-success-emerald/10 px-3 py-2 text-sm text-success-emerald">
                {notice}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent-blue px-4 py-3 text-sm font-semibold text-white transition hover:bg-accent-blue/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading && <LoaderCircle className="h-4 w-4 animate-spin" />}
              {isLoading ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs leading-relaxed text-text-muted">
            Your analyses are associated with your account. ULIONG will never ask you to share your password.
          </p>
        </section>
      </div>
    </main>
  );
    }
                  
