import React, { useState } from 'react';
import { Bell, Search, Moon, Sun, ToggleLeft, ToggleRight } from 'lucide-react';
import { useApiKeyStore } from '../../store/apiKeyStore';
import { usePaymentStore } from '../../store/paymentStore';
import { cn } from '../../utils/helpers';
import toast from 'react-hot-toast';

interface TopBarProps {
  title: string;
  subtitle?: string;
}

export const TopBar: React.FC<TopBarProps> = ({ title, subtitle }) => {
  const [darkMode, setDarkMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { mode, toggleMode } = useApiKeyStore();
  const { transactions } = usePaymentStore();

  const recentCount = transactions.filter(
    (t) => new Date(t.createdAt) > new Date(Date.now() - 3600000)
  ).length;

  const handleModeToggle = () => {
    toggleMode();
    const newMode = mode === 'test' ? 'live' : 'test';
    toast(
      newMode === 'live'
        ? '🚀 Switched to Live Mode'
        : '⚡ Switched to Test Mode',
      {
        icon: newMode === 'live' ? '🟢' : '🟡',
        style: {
          background: newMode === 'live' ? '#064e3b' : '#451a03',
          color: newMode === 'live' ? '#34d399' : '#fbbf24',
          border: `1px solid ${newMode === 'live' ? '#065f46' : '#78350f'}`,
        },
      }
    );
  };

  const handleDarkModeToggle = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle('dark');
  };

  return (
    <header className="h-16 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 flex items-center px-6 gap-4 flex-shrink-0">
      {/* Title */}
      <div className="flex-1">
        <h1 className="text-lg font-semibold text-gray-900 dark:text-white leading-none">{title}</h1>
        {subtitle && <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{subtitle}</p>}
      </div>

      {/* Search */}
      <div className="hidden md:flex items-center relative">
        <Search className="absolute left-3 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search transactions..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9 pr-4 py-2 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl w-56 focus:outline-none focus:ring-2 focus:ring-violet-500 text-gray-900 dark:text-white placeholder:text-gray-400"
        />
      </div>

      {/* Mode Toggle */}
      <div className="flex items-center gap-2">
        <span className={cn(
          'text-xs font-medium hidden sm:block',
          mode === 'test' ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'
        )}>
          {mode === 'test' ? 'TEST' : 'LIVE'}
        </span>
        <button
          onClick={handleModeToggle}
          className={cn(
            'transition-colors',
            mode === 'test' ? 'text-amber-500' : 'text-emerald-500'
          )}
        >
          {mode === 'test' ? (
            <ToggleLeft className="w-8 h-8" />
          ) : (
            <ToggleRight className="w-8 h-8" />
          )}
        </button>
      </div>

      {/* Notifications */}
      <button className="relative p-2 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
        <Bell className="w-5 h-5" />
        {recentCount > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-violet-600 text-white text-xs rounded-full flex items-center justify-center font-bold leading-none">
            {recentCount > 9 ? '9+' : recentCount}
          </span>
        )}
      </button>

      {/* Dark Mode */}
      <button
        onClick={handleDarkModeToggle}
        className="p-2 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
      >
        {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
      </button>
    </header>
  );
};
