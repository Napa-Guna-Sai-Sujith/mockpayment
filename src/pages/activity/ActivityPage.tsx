import React, { useMemo } from 'react';
import {
  Activity, CreditCard, Key, Webhook, LogIn, Settings,
  CheckCircle, XCircle, AlertCircle, RefreshCw
} from 'lucide-react';
import { usePaymentStore } from '../../store/paymentStore';
import { useApiKeyStore } from '../../store/apiKeyStore';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { formatRelativeTime } from '../../utils/helpers';

interface ActivityEvent {
  id: string;
  type: 'payment' | 'key' | 'webhook' | 'auth' | 'system';
  action: string;
  description: string;
  status: 'success' | 'failed' | 'info';
  timestamp: string;
  meta?: string;
}

export const ActivityPage: React.FC = () => {
  const { transactions } = usePaymentStore();
  const { keys } = useApiKeyStore();

  const events: ActivityEvent[] = useMemo(() => {
    const txnEvents: ActivityEvent[] = transactions.slice(0, 20).map(t => ({
      id: `txn_${t.id}`,
      type: 'payment',
      action: t.status === 'success' ? 'Payment processed' : t.status === 'refunded' ? 'Payment refunded' : 'Payment failed',
      description: `${t.transactionId} · ${t.currency} ${t.amount}`,
      status: (t.status === 'success' ? 'success' : t.status === 'failed' ? 'failed' : 'info') as 'success' | 'failed' | 'info',
      timestamp: t.createdAt,
      meta: t.customerEmail,
    }));

    const keyEvents: ActivityEvent[] = keys.map(k => ({
      id: `key_${k.id}`,
      type: 'key',
      action: 'API key generated',
      description: `${k.name} – ${k.mode} mode`,
      status: 'info',
      timestamp: k.createdAt,
      meta: k.publishableKey.substring(0, 20) + '...',
    }));

    const systemEvents: ActivityEvent[] = [
      {
        id: 'sys_login',
        type: 'auth',
        action: 'User signed in',
        description: 'Successful authentication',
        status: 'success',
        timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        meta: 'Chrome · Mac OS',
      },
      {
        id: 'sys_2',
        type: 'system',
        action: 'Rate limit warning',
        description: '80% of hourly limit reached',
        status: 'info',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        meta: '800/1000 requests used',
      },
    ];

    return [...txnEvents, ...keyEvents, ...systemEvents]
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [transactions, keys]);

  const typeIcon: Record<string, React.ReactNode> = {
    payment: <CreditCard className="w-4 h-4" />,
    key: <Key className="w-4 h-4" />,
    webhook: <Webhook className="w-4 h-4" />,
    auth: <LogIn className="w-4 h-4" />,
    system: <Settings className="w-4 h-4" />,
  };

  const statusIcon = {
    success: <CheckCircle className="w-4 h-4 text-emerald-500" />,
    failed: <XCircle className="w-4 h-4 text-red-500" />,
    info: <AlertCircle className="w-4 h-4 text-blue-500" />,
  };

  const typeBg: Record<string, string> = {
    payment: 'bg-violet-50 dark:bg-violet-900/20 text-violet-600 dark:text-violet-400',
    key: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400',
    webhook: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400',
    auth: 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400',
    system: 'bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400',
  };

  // Group by date
  const grouped = events.reduce<Record<string, ActivityEvent[]>>((acc, event) => {
    const date = new Date(event.timestamp).toDateString();
    if (!acc[date]) acc[date] = [];
    acc[date].push(event);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Events', value: events.length, color: 'text-violet-600' },
          { label: 'Successful', value: events.filter(e => e.status === 'success').length, color: 'text-emerald-600' },
          { label: 'Failed', value: events.filter(e => e.status === 'failed').length, color: 'text-red-500' },
          { label: 'Info', value: events.filter(e => e.status === 'info').length, color: 'text-blue-600' },
        ].map((s) => (
          <Card key={s.label} padding="sm">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-400 mt-0.5">{s.label}</p>
          </Card>
        ))}
      </div>

      {/* Activity Feed */}
      <Card>
        <div className="flex items-center gap-2 mb-4">
          <Activity className="w-5 h-5 text-violet-600 dark:text-violet-400" />
          <h3 className="font-semibold text-gray-900 dark:text-white">Activity Feed</h3>
        </div>

        {Object.entries(grouped).length === 0 ? (
          <div className="text-center py-12">
            <RefreshCw className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-400">No activity yet</p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(grouped).slice(0, 7).map(([date, dayEvents]) => (
              <div key={date}>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                  {new Date(date).toDateString() === new Date().toDateString() ? 'Today' :
                   new Date(date).toDateString() === new Date(Date.now() - 86400000).toDateString() ? 'Yesterday' :
                   date}
                </p>
                <div className="relative">
                  <div className="absolute left-4 top-0 bottom-0 w-px bg-gray-100 dark:bg-gray-800" />
                  <div className="space-y-3">
                    {dayEvents.map((event) => (
                      <div key={event.id} className="flex items-start gap-4 pl-10 relative">
                        <div className={`absolute left-2 top-2 w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${typeBg[event.type]}`}>
                          {typeIcon[event.type]}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm font-medium text-gray-900 dark:text-white">{event.action}</p>
                            {statusIcon[event.status]}
                            <Badge
                              variant={event.status === 'success' ? 'success' : event.status === 'failed' ? 'danger' : 'info'}
                              size="sm"
                            >
                              {event.type}
                            </Badge>
                          </div>
                          <p className="text-xs text-gray-400 mt-0.5 truncate">{event.description}</p>
                          {event.meta && <p className="text-xs text-gray-300 dark:text-gray-500">{event.meta}</p>}
                        </div>
                        <span className="text-xs text-gray-400 flex-shrink-0">{formatRelativeTime(event.timestamp)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};
