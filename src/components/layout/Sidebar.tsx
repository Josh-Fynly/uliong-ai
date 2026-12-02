import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Shield, LayoutDashboard, Search, History, Settings,
  Menu, X, ChevronRight, LogOut, UserRound,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { APP_NAME } from '../../lib/constants';
import { useAuthStore } from '../../stores/authStore';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/scan', icon: Search, label: 'Scan Centre' },
  { to: '/history', icon: History, label: 'History' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const user = useAuthStore((state) => state.user);
  const signOut = useAuthStore((state) => state.signOut);
  const isLoading = useAuthStore((state) => state.isLoading);
  const navigate = useNavigate();

  const handleSignOut = async () => {
    const success = await signOut();
    if (success) navigate('/auth', { replace: true });
    setMobileOpen(false);
  };

  const accountBlock = (compact = false) => (
    <div className="border-t border-border-subtle p-3">
      <div className="mb-2 flex min-w-0 items-center gap-2 px-2 py-2">
        <UserRound className="h-4 w-4 shrink-0 text-text-muted" />
        {!compact && (
          <span className="truncate text-xs text-text-muted" title={user?.email ?? ''}>
            {user?.email ?? 'Signed in'}
          </span>
        )}
      </div>
      <button
        type="button"
        onClick={handleSignOut}
        disabled={isLoading}
        title={compact ? 'Sign out' : undefined}
        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-text-secondary transition hover:bg-danger-red/10 hover:text-danger-red disabled:opacity-50"
      >
        <LogOut className="h-5 w-5 shrink-0" />
        {!compact && <span>{isLoading ? 'Signing out…' : 'Sign out'}</span>}
      </button>
    </div>
  );

  const navigation = (mobile = false) => (
    <nav className="space-y-1 px-3">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={() => mobile && setMobileOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all ${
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
  );

  const brand = (mobile = false) => (
    <div className="flex items-center gap-3 p-5">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-blue/20">
        <Shield className="h-6 w-6 text-accent-blue" />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-text-primary">{APP_NAME}</p>
        <p className="text-xs text-text-muted">Content risk analysis</p>
      </div>
      {mobile && (
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
          className="ml-auto rounded-lg p-2 text-text-muted hover:text-text-primary"
        >
          <X className="h-5 w-5" />
        </button>
      )}
    </div>
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setMobileOpen((open) => !open)}
        aria-label="Toggle navigation menu"
        className="fixed left-4 top-4 z-50 rounded-lg border border-border-subtle bg-bg-secondary p-2 text-text-secondary hover:text-text-primary lg:hidden"
      >
        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.button
              type="button"
              aria-label="Close navigation overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-black/60 lg:hidden"
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-border-subtle bg-bg-primary lg:hidden"
            >
              {brand(true)}
              <div className="flex-1">{navigation(true)}</div>
              {accountBlock(false)}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <aside className={`sticky top-0 hidden h-screen flex-col border-r border-border-subtle bg-bg-primary transition-all duration-200 lg:flex ${collapsed ? 'w-16' : 'w-64'}`}>
        <div className="flex items-center gap-2 border-b border-border-subtle p-4">
          <NavLink to="/" className="flex min-w-0 flex-1 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-blue/20">
              <Shield className="h-5 w-5 text-accent-blue" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-text-primary">{APP_NAME}</p>
                <p className="text-[10px] text-text-muted">Content risk analysis</p>
              </div>
            )}
          </NavLink>
          <button
            type="button"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="rounded-lg p-1.5 text-text-muted hover:bg-white/5 hover:text-text-primary"
          >
            <ChevronRight className={`h-4 w-4 transition-transform ${collapsed ? '' : 'rotate-180'}`} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              title={collapsed ? item.label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all ${
                  isActive
                    ? 'bg-accent-blue/10 text-accent-blue'
                    : 'text-text-secondary hover:bg-white/5 hover:text-text-primary'
                }`
              }
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-border-subtle p-3">
          <NavLink
            to="/"
            title={collapsed ? 'Home' : undefined}
            className="mb-2 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-text-muted hover:bg-white/5 hover:text-text-primary"
          >
            <Shield className="h-5 w-5 shrink-0" />
            {!collapsed && <span>Home</span>}
          </NavLink>
        </div>
        {accountBlock(collapsed)}
      </aside>
    </>
  );
          }
