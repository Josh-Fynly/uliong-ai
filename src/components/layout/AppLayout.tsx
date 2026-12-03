import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Menu,
  X,
  Shield,
  LayoutDashboard,
  Search,
  History,
  Settings,
  LogOut,
  UserRound,
} from 'lucide-react';
import { APP_NAME } from '../../lib/constants';
import { useAuthStore } from '../../stores/authStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { Sidebar } from './Sidebar';
import { BottomNav } from './BottomNav';

const mobileNavItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/scan', icon: Search, label: 'Scan Centre' },
  { to: '/history', icon: History, label: 'History' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const user = useAuthStore((state) => state.user);
  const signOut = useAuthStore((state) => state.signOut);
  const isLoading = useAuthStore((state) => state.isLoading);
  const loadSettingsForUser = useSettingsStore((state) => state.loadSettingsForUser);
  const navigate = useNavigate();

  useEffect(() => {
    loadSettingsForUser(user?.id ?? null);
  }, [user?.id, loadSettingsForUser]);

  const handleSignOut = async () => {
    const success = await signOut();
    if (success) {
      setMobileOpen(false);
      navigate('/auth', { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary">
      <div className="flex min-h-screen">
        <Sidebar />

        <div className="flex min-h-screen min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border-subtle bg-bg-primary/95 px-4 backdrop-blur-xl lg:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-bg-secondary text-text-secondary transition hover:text-text-primary"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex min-w-0 items-center gap-2">
              <Shield className="h-5 w-5 shrink-0 text-accent-blue" />
              <span className="truncate text-sm font-semibold text-text-primary">{APP_NAME}</span>
            </div>
          </header>

          <main className="min-h-0 min-w-0 flex-1 pb-20 lg:pb-0">
            <Outlet />
          </main>
        </div>
      </div>

      <BottomNav />

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.button
              type="button"
              aria-label="Close navigation menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-black/65 lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              className="fixed inset-y-0 left-0 z-50 flex w-[min(18rem,85vw)] flex-col border-r border-border-subtle bg-bg-primary shadow-2xl lg:hidden"
              aria-label="Mobile navigation"
            >
              <div className="flex h-16 items-center gap-3 border-b border-border-subtle px-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-blue/15">
                  <Shield className="h-5 w-5 text-accent-blue" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-text-primary">{APP_NAME}</p>
                  <p className="text-xs text-text-muted">Content risk analysis</p>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="ml-auto inline-flex h-9 w-9 items-center justify-center rounded-lg text-text-muted hover:bg-white/5 hover:text-text-primary"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="flex-1 space-y-1 p-3">
                {mobileNavItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex min-h-12 items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                        isActive
                          ? 'bg-accent-blue/10 text-accent-blue'
                          : 'text-text-secondary hover:bg-white/5 hover:text-text-primary'
                      }`
                    }
                  >
                    <item.icon className="h-5 w-5 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </nav>

              <div className="border-t border-border-subtle p-4">
                <div className="mb-3 flex min-w-0 items-center gap-2 px-1">
                  <UserRound className="h-4 w-4 shrink-0 text-text-muted" />
                  <span className="truncate text-xs text-text-muted">{user?.email ?? 'Signed in'}</span>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={isLoading}
                  className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-text-secondary transition hover:bg-danger-red/10 hover:text-danger-red disabled:opacity-50"
                >
                  <LogOut className="h-5 w-5" />
                  {isLoading ? 'Signing out…' : 'Sign out'}
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
                    }
                        
