import React, { useMemo, useState } from 'react';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { usePaymentStore } from '../../store/paymentStore';
import { StatCard } from '../../components/ui/Card';
import { DollarSign, TrendingUp, CreditCard, CheckCircle, XCircle, RotateCcw } from 'lucide-react';
import { generateChartData } from '../../utils/helpers';

const COLORS = ['#7c3aed', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
const METHOD_COLORS = { card: '#7c3aed', wallet: '#06b6d4', bank: '#10b981', upi: '#f59e0b' };

export const AnalyticsPage: React.FC = () => {
  const { transactions } = usePaymentStore();
  const [period, setPeriod] = useState<7 | 14 | 30>(30);

  const chartData = useMemo(() => generateChartData(period), [period]);

  const stats = useMemo(() => {
    const success = transactions.filter(t => t.status === 'success');
    const failed = transactions.filter(t => t.status === 'failed');
    const refunded = transactions.filter(t => t.status === 'refunded');
    const totalRevenue = success.reduce((s, t) => s + t.amountUSD, 0);
    const successRate = transactions.length > 0 ? (success.length / transactions.length) * 100 : 0;
    const avgValue = success.length > 0 ? totalRevenue / success.length : 0;
    return { totalRevenue, successCount: success.length, failedCount: failed.length, refundedCount: refunded.length, total: transactions.length, successRate, avgValue };
  }, [transactions]);

  const methodData = useMemo(() => {
    const counts: Record<string, { count: number; revenue: number }> = {};
    transactions.filter(t => t.status === 'success').forEach(t => {
      if (!counts[t.method]) counts[t.method] = { count: 0, revenue: 0 };
      counts[t.method].count++;
      counts[t.method].revenue += t.amountUSD;
    });
    return Object.entries(counts).map(([method, data]) => ({
      name: method.charAt(0).toUpperCase() + method.slice(1),
      count: data.count,
      revenue: Math.round(data.revenue * 100) / 100,
    }));
  }, [transactions]);

  const currencyData = useMemo(() => {
    const counts: Record<string, { count: number; revenue: number }> = {};
    transactions.filter(t => t.status === 'success').forEach(t => {
      if (!counts[t.currency]) counts[t.currency] = { count: 0, revenue: 0 };
      counts[t.currency].count++;
      counts[t.currency].revenue += t.amountUSD;
    });
    return Object.entries(counts)
      .map(([currency, data]) => ({
        name: currency,
        count: data.count,
        revenue: Math.round(data.revenue * 100) / 100,
      }))
      .sort((a, b) => b.revenue - a.revenue);
  }, [transactions]);

  const hourlyData = useMemo(() => {
    const hours: Record<number, { success: number; failed: number }> = {};
    for (let i = 0; i < 24; i++) hours[i] = { success: 0, failed: 0 };
    transactions.forEach(t => {
      const hour = new Date(t.createdAt).getHours();
      if (t.status === 'success') hours[hour].success++;
      else if (t.status === 'failed') hours[hour].failed++;
    });
    return Object.entries(hours).map(([hour, data]) => ({
      hour: `${hour.padStart(2, '0')}:00`,
      ...data,
    }));
  }, [transactions]);

  return (
    <div className="space-y-6">
      {/* Period Selector */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Showing data for the last <strong>{period} days</strong>
        </p>
        <div className="flex gap-2">
          {([7, 14, 30] as const).map((d) => (
            <button
              key={d}
              onClick={() => setPeriod(d)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                period === d
                  ? 'bg-violet-600 text-white'
                  : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-violet-300'
              }`}
            >
              {d}D
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Revenue"
          value={`$${stats.totalRevenue.toFixed(2)}`}
          icon={<DollarSign className="w-6 h-6" />}
          color="violet"
          subtitle={`${stats.successCount} successful txns`}
        />
        <StatCard
          title="Success Rate"
          value={`${stats.successRate.toFixed(1)}%`}
          icon={<CheckCircle className="w-6 h-6" />}
          color="emerald"
          subtitle={`${stats.failedCount} failed`}
        />
        <StatCard
          title="Avg Transaction"
          value={`$${stats.avgValue.toFixed(2)}`}
          icon={<TrendingUp className="w-6 h-6" />}
          color="blue"
        />
        <StatCard
          title="Total Transactions"
          value={stats.total.toString()}
          icon={<CreditCard className="w-6 h-6" />}
          color="amber"
          subtitle={`${stats.refundedCount} refunded`}
        />
      </div>

      {/* Revenue Trend */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700/50 p-6">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Revenue Trend</h3>
        <p className="text-sm text-gray-400 mb-4">Daily revenue for the last {period} days</p>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="revenueGrad2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} interval={Math.floor(period / 7)} />
            <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} />
            <Tooltip
              contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', fontSize: '12px' }}
              formatter={(v) => [`$${Number(v).toFixed(2)}`, 'Revenue']}
            />
            <Area type="monotone" dataKey="revenue" stroke="#7c3aed" strokeWidth={2.5} fill="url(#revenueGrad2)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Transaction Volume */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700/50 p-6">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Transaction Volume</h3>
        <p className="text-sm text-gray-400 mb-4">Successful vs failed transactions</p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} interval={Math.floor(period / 7)} />
            <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', fontSize: '12px' }} />
            <Legend formatter={(v) => <span className="text-xs text-gray-500">{v}</span>} />
            <Bar dataKey="transactions" name="Success" fill="#7c3aed" radius={[4, 4, 0, 0]} />
            <Bar dataKey="failed" name="Failed" fill="#f87171" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Payment Methods Breakdown */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700/50 p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-1">By Payment Method</h3>
          <p className="text-sm text-gray-400 mb-4">Revenue distribution</p>
          {methodData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={methodData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={4} dataKey="revenue">
                  {methodData.map((entry, index) => (
                    <Cell key={index} fill={METHOD_COLORS[entry.name.toLowerCase() as keyof typeof METHOD_COLORS] || COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Legend iconType="circle" iconSize={8} formatter={(v) => <span className="text-xs text-gray-500">{v}</span>} />
                <Tooltip formatter={(v) => [`$${Number(v).toFixed(2)}`, 'Revenue']} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[200px] flex items-center justify-center text-gray-400 text-sm">No data yet</div>
          )}
        </div>

        {/* Currency Distribution */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700/50 p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-1">By Currency</h3>
          <p className="text-sm text-gray-400 mb-4">Transaction count</p>
          <div className="space-y-3">
            {currencyData.slice(0, 6).map((c, i) => {
              const max = currencyData[0]?.count || 1;
              return (
                <div key={c.name}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{c.name}</span>
                    </div>
                    <span className="text-sm text-gray-500">{c.count} txns</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${(c.count / max) * 100}%`, background: COLORS[i % COLORS.length] }}
                    />
                  </div>
                </div>
              );
            })}
            {currencyData.length === 0 && <p className="text-sm text-gray-400 text-center py-8">No data yet</p>}
          </div>
        </div>

        {/* Hourly Pattern */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700/50 p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Hourly Activity</h3>
          <p className="text-sm text-gray-400 mb-4">Transactions by hour of day</p>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={hourlyData}>
              <XAxis dataKey="hour" tick={{ fontSize: 9, fill: '#9ca3af' }} axisLine={false} tickLine={false} interval={5} />
              <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', fontSize: '12px' }} />
              <Line type="monotone" dataKey="success" stroke="#7c3aed" strokeWidth={2} dot={false} name="Success" />
              <Line type="monotone" dataKey="failed" stroke="#f87171" strokeWidth={1.5} dot={false} name="Failed" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Status Breakdown */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700/50 p-6">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Transaction Status Summary</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Successful', count: stats.successCount, icon: <CheckCircle className="w-5 h-5" />, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
            { label: 'Failed', count: stats.failedCount, icon: <XCircle className="w-5 h-5" />, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-900/20' },
            { label: 'Refunded', count: stats.refundedCount, icon: <RotateCcw className="w-5 h-5" />, color: 'text-gray-500 dark:text-gray-400', bg: 'bg-gray-100 dark:bg-gray-800' },
            { label: 'Total', count: stats.total, icon: <CreditCard className="w-5 h-5" />, color: 'text-violet-600 dark:text-violet-400', bg: 'bg-violet-50 dark:bg-violet-900/20' },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-3 p-4 rounded-xl bg-gray-50 dark:bg-gray-800">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${item.bg} ${item.color}`}>
                {item.icon}
              </div>
              <div>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{item.count}</p>
                <p className="text-xs text-gray-400">{item.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
