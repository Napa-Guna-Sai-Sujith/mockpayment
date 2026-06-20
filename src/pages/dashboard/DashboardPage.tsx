import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign, TrendingUp, CreditCard, CheckCircle, ArrowRight,
  Zap, Key, Webhook, BookOpen, AlertCircle, GraduationCap,
  FileText, ShoppingCart, Code2, Layers, RotateCcw
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import { usePaymentStore } from '../../store/paymentStore';
import { useAuthStore } from '../../store/authStore';
import { useApiKeyStore } from '../../store/apiKeyStore';
import { StatCard } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { formatCurrency, formatRelativeTime, generateChartData } from '../../utils/helpers';
import { Transaction } from '../../types';

const COLORS = ['#7c3aed', '#06b6d4', '#10b981', '#f59e0b'];
const methodLabels: Record<string, string> = { card: 'Card', wallet: 'Wallet', bank: 'Bank', upi: 'UPI' };

export const DashboardPage: React.FC = () => {
  const { transactions, wallet } = usePaymentStore();
  const { user } = useAuthStore();
  const { mode, keys } = useApiKeyStore();

  const chartData = useMemo(() => generateChartData(14), []);
  const recentTxns = transactions.slice(0, 5);

  const stats = useMemo(() => {
    const success = transactions.filter(t => t.status === 'success');
    const totalRevenue = success.reduce((s, t) => s + t.amountUSD, 0);
    const successRate = transactions.length > 0 ? (success.length / transactions.length) * 100 : 0;
    const avgValue = success.length > 0 ? totalRevenue / success.length : 0;
    return { totalRevenue, totalTransactions: transactions.length, successRate, avgValue };
  }, [transactions]);

  const methodBreakdown = useMemo(() => {
    const counts: Record<string, { count: number; revenue: number }> = {};
    transactions.filter(t => t.status === 'success').forEach(t => {
      if (!counts[t.method]) counts[t.method] = { count: 0, revenue: 0 };
      counts[t.method].count++;
      counts[t.method].revenue += t.amountUSD;
    });
    return Object.entries(counts).map(([method, data]) => ({
      name: methodLabels[method] || method,
      value: data.count,
      revenue: data.revenue,
    }));
  }, [transactions]);

  const quickActions = [
    { label: 'Test Payment', icon: Zap, path: '/payment/new', color: 'bg-violet-500' },
    { label: 'Checkout Demo', icon: ShoppingCart, path: '/checkout-simulator', color: 'bg-pink-500' },
    { label: 'API Keys', icon: Key, path: '/api-keys', color: 'bg-blue-500' },
    { label: 'Integration Guide', icon: Code2, path: '/integration', color: 'bg-emerald-500' },
    { label: 'Webhooks', icon: Webhook, path: '/webhooks', color: 'bg-orange-500' },
    { label: 'API Docs', icon: BookOpen, path: '/docs', color: 'bg-amber-500' },
    { label: 'Receipts', icon: FileText, path: '/receipts', color: 'bg-teal-500' },
    { label: 'Templates', icon: Layers, path: '/templates', color: 'bg-indigo-500' },
  ];

  const activeKey = keys.find(k => k.isActive);
  const refundedCount = transactions.filter(t => t.status === 'refunded').length;
  const failedCount = transactions.filter(t => t.status === 'failed').length;

  return (
    <div className="space-y-6">

      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-violet-600 to-purple-700 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 right-24 w-32 h-32 bg-white/5 rounded-full translate-y-1/2" />
        <div className="relative">
          <div className="flex items-start justify-between flex-wrap gap-3">
            <div>
              <h2 className="text-xl font-bold mb-1">Welcome back, {user?.name?.split(' ')[0]}! 👋</h2>
              <p className="text-violet-200 text-sm">
                You're in <strong>{mode} mode</strong>. All transactions are simulated — no real money.
              </p>
            </div>
            <Badge variant={mode === 'test' ? 'warning' : 'success'} className="bg-white/20 text-white border-white/30 flex-shrink-0">
              {mode === 'test' ? '⚡ Test Mode' : '🟢 Live Mode'}
            </Badge>
          </div>
          <div className="flex items-center gap-3 mt-4 flex-wrap">
            <Link to="/payment/new" className="flex items-center gap-2 px-4 py-2 bg-white text-violet-700 rounded-xl text-sm font-semibold hover:bg-violet-50 transition-colors">
              <Zap className="w-4 h-4" /> Test a Payment
            </Link>
            <Link to="/integration" className="flex items-center gap-2 px-4 py-2 bg-white/10 text-white rounded-xl text-sm font-medium hover:bg-white/20 transition-colors border border-white/20">
              <GraduationCap className="w-4 h-4" /> Integration Guide
            </Link>
            <Link to="/docs" className="flex items-center gap-2 px-4 py-2 bg-white/10 text-white rounded-xl text-sm font-medium hover:bg-white/20 transition-colors border border-white/20">
              <BookOpen className="w-4 h-4" /> API Docs
            </Link>
          </div>
        </div>
      </div>

      {/* College Project Quick-Start */}
      <div className="bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 rounded-2xl p-5 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -translate-y-1/3 translate-x-1/3 blur-2xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="text-3xl">🎓</div>
            <div>
              <p className="font-bold text-lg leading-tight">Building a College Project?</p>
              <p className="text-violet-200 text-sm">Get copy-paste code, templates & step-by-step guides for your project</p>
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Link to="/integration" className="flex items-center gap-1.5 px-4 py-2 bg-white text-violet-700 rounded-xl text-sm font-semibold hover:bg-violet-50 transition-colors whitespace-nowrap">
              📋 Integration Guide
            </Link>
            <Link to="/templates" className="flex items-center gap-1.5 px-4 py-2 bg-white/10 border border-white/20 text-white rounded-xl text-sm font-medium hover:bg-white/20 transition-colors whitespace-nowrap">
              📦 Project Templates
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Revenue" value={`$${stats.totalRevenue.toFixed(2)}`} change={12.5} icon={<DollarSign className="w-6 h-6" />} color="violet" />
        <StatCard title="Transactions" value={stats.totalTransactions.toString()} change={8.3} icon={<CreditCard className="w-6 h-6" />} color="blue" />
        <StatCard title="Success Rate" value={`${stats.successRate.toFixed(1)}%`} change={-2.1} icon={<CheckCircle className="w-6 h-6" />} color="emerald" />
        <StatCard title="Avg. Transaction" value={`$${stats.avgValue.toFixed(2)}`} change={5.7} icon={<TrendingUp className="w-6 h-6" />} color="amber" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700/50 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Revenue Over Time</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Last 14 days</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', fontSize: '12px' }} formatter={(v) => [`$${Number(v).toFixed(2)}`, 'Revenue']} />
              <Area type="monotone" dataKey="revenue" stroke="#7c3aed" strokeWidth={2} fill="url(#revenueGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Payment Methods */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700/50 p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Payment Methods</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">By transaction count</p>
          {methodBreakdown.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={methodBreakdown} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={4} dataKey="value">
                  {methodBreakdown.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Legend iconType="circle" iconSize={8} formatter={(v) => <span className="text-xs text-gray-600 dark:text-gray-400">{v}</span>} />
                <Tooltip formatter={(v) => [Number(v), 'Transactions']} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[180px] flex items-center justify-center text-gray-400 text-sm">No data yet</div>
          )}
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Transactions */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700/50 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 dark:text-white">Recent Transactions</h3>
            <Link to="/transactions" className="text-sm text-violet-600 dark:text-violet-400 hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {recentTxns.map((txn) => <TransactionRow key={txn.id} txn={txn} />)}
            {recentTxns.length === 0 && (
              <div className="text-center py-8 text-gray-400">
                <CreditCard className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No transactions yet</p>
                <Link to="/payment/new" className="text-xs text-violet-600 dark:text-violet-400 hover:underline mt-1 block">Create a test payment →</Link>
              </div>
            )}
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-4">
          {/* Quick Actions */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700/50 p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Quick Actions</h3>
            <div className="grid grid-cols-4 gap-2">
              {quickActions.map((action) => (
                <Link key={action.path + action.label} to={action.path}
                  className="flex flex-col items-center gap-1.5 p-2.5 rounded-xl border border-gray-100 dark:border-gray-800 hover:border-violet-200 dark:hover:border-violet-800 hover:bg-violet-50 dark:hover:bg-violet-900/10 transition-all group">
                  <div className={`w-8 h-8 rounded-xl ${action.color} flex items-center justify-center`}>
                    <action.icon className="w-3.5 h-3.5 text-white" />
                  </div>
                  <span className="text-xs font-medium text-gray-600 dark:text-gray-400 text-center group-hover:text-violet-600 dark:group-hover:text-violet-400 leading-tight">{action.label}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* API Key Status */}
          {activeKey && (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700/50 p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900 dark:text-white">Active API Key</h3>
                <Link to="/api-keys" className="text-xs text-violet-600 dark:text-violet-400 hover:underline">Manage</Link>
              </div>
              <div className="space-y-2">
                <div>
                  <p className="text-xs text-gray-400 mb-1">Publishable Key</p>
                  <code className="text-xs font-mono text-violet-600 dark:text-violet-400 truncate block">{activeKey.publishableKey.slice(0, 24)}...</code>
                </div>
                <div>
                  <p className="text-xs text-gray-400 mb-1">Secret Key</p>
                  <code className="text-xs font-mono text-gray-400 truncate block">sk_test_{"•".repeat(16)}...</code>
                </div>
                <Badge variant={activeKey.mode === 'test' ? 'warning' : 'success'} size="sm" dot className="mt-1">
                  {activeKey.mode} mode
                </Badge>
              </div>
            </div>
          )}

          {/* Transaction Summary */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700/50 p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-900 dark:text-white">Summary</h3>
              <Link to="/analytics" className="text-xs text-violet-600 dark:text-violet-400 hover:underline">Analytics</Link>
            </div>
            <div className="space-y-2">
              {[
                { label: 'Successful', value: transactions.filter(t => t.status === 'success').length, color: 'text-emerald-600 dark:text-emerald-400' },
                { label: 'Failed', value: failedCount, color: 'text-red-500' },
                { label: 'Refunded', value: refundedCount, color: 'text-gray-500 dark:text-gray-400' },
                { label: 'Wallet USD', value: `$${wallet.totalUSD.toFixed(0)}`, color: 'text-violet-600 dark:text-violet-400' },
              ].map(item => (
                <div key={item.label} className="flex justify-between items-center py-1.5 border-b border-gray-50 dark:border-gray-800 last:border-0">
                  <span className="text-xs text-gray-500 dark:text-gray-400">{item.label}</span>
                  <span className={`text-sm font-bold ${item.color}`}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const statusVariant: Record<string, 'success' | 'danger' | 'warning' | 'neutral'> = {
  success: 'success', failed: 'danger', pending: 'warning', refunded: 'neutral',
};

const TransactionRow: React.FC<{ txn: Transaction }> = ({ txn }) => (
  <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
    <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
      txn.status === 'success' ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600' :
      txn.status === 'failed' ? 'bg-red-50 dark:bg-red-900/20 text-red-500' :
      txn.status === 'refunded' ? 'bg-gray-50 dark:bg-gray-800 text-gray-500' :
      'bg-amber-50 dark:bg-amber-900/20 text-amber-600'
    }`}>
      {txn.status === 'success' ? <CheckCircle className="w-4 h-4" /> :
       txn.status === 'failed' ? <AlertCircle className="w-4 h-4" /> :
       txn.status === 'refunded' ? <RotateCcw className="w-4 h-4" /> :
       <CreditCard className="w-4 h-4" />}
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{txn.description}</p>
      <p className="text-xs text-gray-400">{txn.customerEmail} · {formatRelativeTime(txn.createdAt)}</p>
    </div>
    <div className="text-right flex-shrink-0">
      <p className="text-sm font-semibold text-gray-900 dark:text-white">{formatCurrency(txn.amount, txn.currency)}</p>
      <Badge variant={statusVariant[txn.status]} dot size="sm">{txn.status}</Badge>
    </div>
  </div>
);
