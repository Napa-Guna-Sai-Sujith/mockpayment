import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  CreditCard,
  Key,
  Wallet,
  Webhook,
  BookOpen,
  Settings,
  ChevronLeft,
  ChevronRight,
  Zap,
  Activity,
  LogOut,
  HelpCircle,
  BarChart3,
  ShoppingCart,
  Package,
  FileText,
  Code2,
  Layers,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useApiKeyStore } from '../../store/apiKeyStore';
import { cn } from '../../utils/helpers';
import { Badge } from '../ui/Badge';

const navItems = [
  {
    group: 'Overview',
    items: [
      { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
      { path: '/analytics', icon: BarChart3, label: 'Analytics' },
      { path: '/activity', icon: Activity, label: 'Activity Log' },
    ],
  },
  {
    group: 'Payments',
    items: [
      { path: '/transactions', icon: CreditCard, label: 'Transactions' },
      { path: '/payment/new', icon: Zap, label: 'Test Payment' },
      { path: '/checkout-simulator', icon: ShoppingCart, label: 'Checkout Demo' },
      { path: '/wallet', icon: Wallet, label: 'Virtual Wallet' },
      { path: '/orders', icon: Package, label: 'Orders' },
      { path: '/receipts', icon: FileText, label: 'Receipts' },
    ],
  },
  {
    group: 'College Project',
    items: [
      { path: '/integration', icon: Code2, label: 'Integration Guide' },
      { path: '/templates', icon: Layers, label: 'Project Templates' },
    ],
  },
  {
    group: 'Developer',
    items: [
      { path: '/api-keys', icon: Key, label: 'API Keys' },
      { path: '/webhooks', icon: Webhook, label: 'Webhooks' },
      { path: '/docs', icon: BookOpen, label: 'API Docs' },
    ],
  },
  {
    group: 'Account',
    items: [
      { path: '/settings', icon: Settings, label: 'Settings' },
      { path: '/support', icon: HelpCircle, label: 'Support' },
    ],
  },
];

export const Sidebar: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuthStore();
  const { mode } = useApiKeyStore();
  const location = useLocation();

  return (
    <aside
      className={cn(
        'h-full flex flex-col bg-gray-950 text-white transition-all duration-300 ease-in-out relative',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Logo */}
      <div className="flex items-center justify-between px-4 py-5 border-b border-gray-800 flex-shrink-0">
        {!collapsed && (
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="font-bold text-white text-lg leading-none">PayMock</span>
              <div className="flex items-center gap-1 mt-0.5">
                <div className={cn(
                  'w-1.5 h-1.5 rounded-full',
                  mode === 'test' ? 'bg-amber-400' : 'bg-emerald-400'
                )} />
                <span className={cn(
                  'text-xs font-medium',
                  mode === 'test' ? 'text-amber-400' : 'text-emerald-400'
                )}>
                  {mode === 'test' ? 'Test Mode' : 'Live Mode'}
                </span>
              </div>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-purple-600 rounded-lg flex items-center justify-center mx-auto">
            <Zap className="w-4 h-4 text-white" />
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={cn(
            'p-1 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition-colors flex-shrink-0',
            collapsed && 'absolute -right-3 top-6 bg-gray-950 border border-gray-700 shadow-lg z-10 w-6 h-6 flex items-center justify-center rounded-full p-0'
          )}
        >
          {collapsed ? (
            <ChevronRight className="w-3.5 h-3.5" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Mode Banner */}
      {!collapsed && mode === 'test' && (
        <div className="mx-3 mt-3 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/20">
          <p className="text-xs text-amber-400 font-medium">⚡ Test Mode Active</p>
          <p className="text-xs text-amber-400/70 mt-0.5">No real payments processed</p>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {navItems.map((group) => (
          <div key={group.group}>
            {!collapsed && (
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-2 mb-2">
                {group.group}
              </p>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = location.pathname === item.path ||
                  (item.path !== '/dashboard' && location.pathname.startsWith(item.path));
                return (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      title={collapsed ? item.label : undefined}
                      className={cn(
                        'flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm font-medium transition-all duration-150 group',
                        isActive
                          ? 'bg-violet-600 text-white shadow-md shadow-violet-900/30'
                          : 'text-gray-400 hover:bg-gray-800 hover:text-white',
                        collapsed && 'justify-center px-2'
                      )}
                    >
                      <item.icon className={cn(
                        'flex-shrink-0',
                        collapsed ? 'w-5 h-5' : 'w-4 h-4'
                      )} />
                      {!collapsed && <span>{item.label}</span>}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* User Section */}
      <div className="border-t border-gray-800 p-3 flex-shrink-0">
        {!collapsed ? (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-bold text-white">
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.name}</p>
              <div className="flex items-center gap-1">
                <Badge variant={user?.plan === 'pro' ? 'purple' : 'neutral'} size="sm">
                  {user?.plan?.toUpperCase() || 'FREE'}
                </Badge>
              </div>
            </div>
            <button
              onClick={logout}
              className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors flex-shrink-0"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={logout}
            className="w-full flex justify-center p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        )}
      </div>
    </aside>
  );
};
