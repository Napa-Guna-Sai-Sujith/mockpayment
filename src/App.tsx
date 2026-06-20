import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Layout
import { DashboardLayout } from './components/layout/DashboardLayout';
import { ProtectedRoute } from './components/ProtectedRoute';

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';

// Dashboard Pages
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { TransactionsPage } from './pages/transactions/TransactionsPage';
import { NewPaymentPage } from './pages/payment/NewPaymentPage';
import { WalletPage } from './pages/wallet/WalletPage';
import { ApiKeysPage } from './pages/api-keys/ApiKeysPage';
import { WebhooksPage } from './pages/webhooks/WebhooksPage';
import { AnalyticsPage } from './pages/analytics/AnalyticsPage';
import { DocsPage } from './pages/docs/DocsPage';
import { SettingsPage } from './pages/settings/SettingsPage';
import { ActivityPage } from './pages/activity/ActivityPage';
import { SupportPage } from './pages/support/SupportPage';
import { OrdersPage } from './pages/orders/OrdersPage';
import { ReceiptsPage } from './pages/receipts/ReceiptsPage';
import { IntegrationGuidePage } from './pages/integration/IntegrationGuidePage';
import { ProjectTemplatesPage } from './pages/templates/ProjectTemplatesPage';
import { CheckoutSimulatorPage } from './pages/checkout/CheckoutSimulatorPage';

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#1f2937',
            color: '#f9fafb',
            borderRadius: '12px',
            border: '1px solid #374151',
            fontSize: '14px',
          },
          success: {
            iconTheme: { primary: '#7c3aed', secondary: '#fff' },
          },
          error: {
            iconTheme: { primary: '#ef4444', secondary: '#fff' },
          },
        }}
      />

      <Routes>
        {/* Landing */}
        <Route path="/" element={<LandingPage />} />

        {/* Auth */}
        <Route path="/auth/login" element={<LoginPage />} />
        <Route path="/auth/register" element={<RegisterPage />} />
        <Route path="/auth/reset-password" element={<ResetPasswordPage />} />

        {/* Protected Dashboard */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="activity" element={<ActivityPage />} />
          <Route path="transactions" element={<TransactionsPage />} />
          <Route path="payment/new" element={<NewPaymentPage />} />
          <Route path="checkout-simulator" element={<CheckoutSimulatorPage />} />
          <Route path="wallet" element={<WalletPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="receipts" element={<ReceiptsPage />} />
          <Route path="integration" element={<IntegrationGuidePage />} />
          <Route path="templates" element={<ProjectTemplatesPage />} />
          <Route path="api-keys" element={<ApiKeysPage />} />
          <Route path="webhooks" element={<WebhooksPage />} />
          <Route path="docs" element={<DocsPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="support" element={<SupportPage />} />
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
