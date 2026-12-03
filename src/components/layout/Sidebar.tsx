import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Shield,
  LayoutDashboard,
  Search,
  History,
  Settings,
  ChevronRight,
  LogOut,
  UserRound,
} from 'lucide-react';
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
  const user = useAuthStore((state) => state.user);
  const signOut = useAuthStore((state) => state.signOut);
  const isLoading = useAuthStore((state) => state.isLoading);
  const navigate = useNavigate();

  const handleSignOut = async () => {
    const success = await signOut();
    if (success) navigate('/auth', { replace: true });
  };

  return (
    <aside
      className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border-subtle bg-bg-primary transition-[width] duration-200 lg:flex ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div className="flex min-h-20 items-center gap-2 border-b border-border-subtle p-4">
        <NavLink to="/dashboard" className="flex min-w-0 flex-1 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-blue/15">
            <Shield className="h-5 w-5 text-accent-blue" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-text-primary">{APP_NAME}</p>
              <p className="text-xs text-text-muted">Content risk analysis</p>
            </div>
          )}
        </NavLink>
        <button
          type="button"
          onClick={() => setCollapsed((value) => !value)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-text-muted hover:bg-white/5 hover:text-text-primary"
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
              `flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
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
        <div className={`mb-2 flex min-w-0 items-center gap-2 px-2 py-2 ${collapsed ? 'justify-center' : ''}`}>
          <UserRound className="h-4 w-4 shrink-0 text-text-muted" />
          {!collapsed && (
            <span className="truncate text-xs text-text-muted" title={user?.email ?? ''}>
              {user?.email ?? 'Signed in'}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          disabled={isLoading}
          title={collapsed ? 'Sign out' : undefined}
          className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-text-secondary transition hover:bg-danger-red/10 hover:text-danger-red disabled:opacity-50"
        >
          <LogOut className="h-5 w-5 shrink-0" />
          {!collapsed && <span>{isLoading ? 'Signing out…' : 'Sign out'}</span>}
        </button>
      </div>
    </aside>
  );
}
