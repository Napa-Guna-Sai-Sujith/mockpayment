import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

const pageTitles: Record<string, { title: string; subtitle?: string }> = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Overview of your payment activity' },
  '/analytics': { title: 'Analytics', subtitle: 'Detailed payment analytics and trends' },
  '/activity': { title: 'Activity Log', subtitle: 'Recent API calls and system events' },
  '/transactions': { title: 'Transactions', subtitle: 'View and manage all payment transactions' },
  '/payment/new': { title: 'Test Payment', subtitle: 'Simulate a payment transaction' },
  '/checkout-simulator': { title: 'Checkout Simulator', subtitle: 'Full end-to-end checkout demo store' },
  '/wallet': { title: 'Virtual Wallet', subtitle: 'Manage your test balances' },
  '/orders': { title: 'Order Management', subtitle: 'Track and manage customer orders' },
  '/receipts': { title: 'Receipts & Invoices', subtitle: 'Generate and print payment receipts' },
  '/integration': { title: 'Integration Guide', subtitle: 'Step-by-step guide for your college project' },
  '/templates': { title: 'Project Templates', subtitle: 'Ready-to-use starter templates' },
  '/api-keys': { title: 'API Keys', subtitle: 'Manage your publishable and secret keys' },
  '/webhooks': { title: 'Webhooks', subtitle: 'Configure and monitor webhook endpoints' },
  '/docs': { title: 'API Documentation', subtitle: 'Complete reference for the PayMock API' },
  '/settings': { title: 'Settings', subtitle: 'Manage your account and preferences' },
  '/support': { title: 'Support', subtitle: 'Get help with PayMock' },
};

export const DashboardLayout: React.FC = () => {
  const location = useLocation();
  const pageInfo = pageTitles[location.pathname] || { title: 'PayMock' };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar title={pageInfo.title} subtitle={pageInfo.subtitle} />
        <main className="flex-1 overflow-y-auto">
          <div className="p-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
