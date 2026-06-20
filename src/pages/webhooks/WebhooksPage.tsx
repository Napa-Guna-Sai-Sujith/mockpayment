import React, { useState } from 'react';
import {
  Plus, Trash2, Play, Check, X, RefreshCw, Webhook,
  ChevronDown, ChevronUp, Clock, AlertCircle, CheckCircle2, Copy
} from 'lucide-react';
import { useWebhookStore } from '../../store/webhookStore';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { WebhookEvent, Webhook as WebhookType } from '../../types';
import { formatDate, formatRelativeTime, copyToClipboard } from '../../utils/helpers';
import toast from 'react-hot-toast';

const EVENTS: { id: WebhookEvent; label: string; description: string }[] = [
  { id: 'payment.success', label: 'Payment Success', description: 'Triggered when a payment succeeds' },
  { id: 'payment.failed', label: 'Payment Failed', description: 'Triggered when a payment fails' },
  { id: 'payment.refunded', label: 'Payment Refunded', description: 'Triggered when a payment is refunded' },
  { id: 'payment.pending', label: 'Payment Pending', description: 'Triggered when a payment is pending' },
];

export const WebhooksPage: React.FC = () => {
  const { webhooks, logs, createWebhook, deleteWebhook, toggleWebhook, simulateWebhook, clearLogs } = useWebhookStore();
  const [createModal, setCreateModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState<WebhookType | null>(null);
  const [simulateModal, setSimulateModal] = useState<WebhookType | null>(null);
  const [selectedEvents, setSelectedEvents] = useState<WebhookEvent[]>(['payment.success', 'payment.failed']);
  const [webhookUrl, setWebhookUrl] = useState('');
  const [expandedLogs, setExpandedLogs] = useState<string | null>(null);
  const [simEvent, setSimEvent] = useState<WebhookEvent>('payment.success');
  const [isSimulating, setIsSimulating] = useState(false);

  const handleCreate = () => {
    if (!webhookUrl.trim()) { toast.error('Enter a webhook URL'); return; }
    if (selectedEvents.length === 0) { toast.error('Select at least one event'); return; }
    try {
      new URL(webhookUrl);
    } catch {
      toast.error('Enter a valid URL');
      return;
    }
    createWebhook(webhookUrl, selectedEvents);
    toast.success('Webhook created!');
    setCreateModal(false);
    setWebhookUrl('');
    setSelectedEvents(['payment.success']);
  };

  const handleSimulate = async (webhook: WebhookType) => {
    setIsSimulating(true);
    try {
      await simulateWebhook(webhook.id, simEvent);
      toast.success('Webhook simulated!');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Simulation failed');
    } finally {
      setIsSimulating(false);
      setSimulateModal(null);
    }
  };

  const toggleEvent = (event: WebhookEvent) => {
    setSelectedEvents(prev =>
      prev.includes(event) ? prev.filter(e => e !== event) : [...prev, event]
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {webhooks.length} webhook{webhooks.length !== 1 ? 's' : ''} configured
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          icon={<Plus className="w-4 h-4" />}
          onClick={() => setCreateModal(true)}
        >
          Add Webhook
        </Button>
      </div>

      {/* Webhooks List */}
      <div className="space-y-4">
        {webhooks.map((wh) => {
          const whLogs = logs.filter(l => l.webhookId === wh.id).slice(0, 5);
          const successRate = wh.successCount + wh.failureCount > 0
            ? (wh.successCount / (wh.successCount + wh.failureCount)) * 100
            : 0;

          return (
            <Card key={wh.id} className={!wh.isActive ? 'opacity-60' : ''}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    wh.isActive ? 'bg-violet-50 dark:bg-violet-900/20' : 'bg-gray-100 dark:bg-gray-800'
                  }`}>
                    <Webhook className={`w-5 h-5 ${wh.isActive ? 'text-violet-600 dark:text-violet-400' : 'text-gray-400'}`} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <code className="text-sm font-mono font-semibold text-gray-900 dark:text-white truncate max-w-xs">
                        {wh.url}
                      </code>
                      <Badge variant={wh.isActive ? 'success' : 'neutral'} dot size="sm">
                        {wh.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mb-1">
                      {wh.events.map(e => (
                        <Badge key={e} variant="info" size="sm">{e}</Badge>
                      ))}
                    </div>
                    <p className="text-xs text-gray-400">
                      Created {formatDate(wh.createdAt)}
                      {wh.lastTriggered && ` · Last triggered ${formatRelativeTime(wh.lastTriggered)}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => setSimulateModal(wh)}
                    className="p-2 rounded-lg text-gray-400 hover:text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-900/20 transition-colors"
                    title="Simulate"
                  >
                    <Play className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => toggleWebhook(wh.id)}
                    className={`p-2 rounded-lg transition-colors ${
                      wh.isActive
                        ? 'text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20'
                        : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                    }`}
                    title={wh.isActive ? 'Disable' : 'Enable'}
                  >
                    {wh.isActive ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => setDeleteModal(wh)}
                    className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Stats Row */}
              <div className="grid grid-cols-3 gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl mb-3">
                <div className="text-center">
                  <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{wh.successCount}</p>
                  <p className="text-xs text-gray-400">Successful</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold text-red-500">{wh.failureCount}</p>
                  <p className="text-xs text-gray-400">Failed</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold text-gray-900 dark:text-white">{successRate.toFixed(0)}%</p>
                  <p className="text-xs text-gray-400">Success Rate</p>
                </div>
              </div>

              {/* Secret */}
              <div className="mb-3">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Webhook Secret</p>
                <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2 border border-gray-200 dark:border-gray-700">
                  <code className="text-xs font-mono text-gray-600 dark:text-gray-300 flex-1 truncate">
                    {wh.secret.substring(0, 16)}{'•'.repeat(16)}
                  </code>
                  <button onClick={() => copyToClipboard(wh.secret).then(() => toast.success('Secret copied'))} className="text-gray-400 hover:text-gray-600">
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Logs Toggle */}
              {whLogs.length > 0 && (
                <div>
                  <button
                    onClick={() => setExpandedLogs(expandedLogs === wh.id ? null : wh.id)}
                    className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
                  >
                    <Clock className="w-4 h-4" />
                    Recent Deliveries ({whLogs.length})
                    {expandedLogs === wh.id ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                  {expandedLogs === wh.id && (
                    <div className="mt-2 space-y-1">
                      {whLogs.map((log) => (
                        <div key={log.id} className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/50 text-sm">
                          {log.success
                            ? <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                            : <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />}
                          <Badge variant="info" size="sm">{log.event}</Badge>
                          {log.statusCode && (
                            <span className={`text-xs font-mono ${log.success ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>
                              {log.statusCode}
                            </span>
                          )}
                          {log.duration && <span className="text-xs text-gray-400">{log.duration}ms</span>}
                          <span className="text-xs text-gray-400 ml-auto">{formatRelativeTime(log.createdAt)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </Card>
          );
        })}

        {webhooks.length === 0 && (
          <Card>
            <div className="text-center py-10">
              <Webhook className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="font-medium text-gray-500 dark:text-gray-400">No webhooks configured</p>
              <p className="text-sm text-gray-400 mt-1 mb-4">Add a webhook to receive payment notifications</p>
              <Button variant="primary" size="sm" onClick={() => setCreateModal(true)}>
                Add Your First Webhook
              </Button>
            </div>
          </Card>
        )}
      </div>

      {/* All Logs */}
      {logs.length > 0 && (
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 dark:text-white">All Webhook Logs</h3>
            <button
              onClick={() => { clearLogs(); toast.success('Logs cleared'); }}
              className="text-xs text-gray-400 hover:text-red-500 transition-colors flex items-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Clear All
            </button>
          </div>
          <div className="space-y-1 max-h-64 overflow-y-auto">
            {logs.slice(0, 20).map((log) => (
              <div key={log.id} className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/50 text-sm">
                {log.success
                  ? <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  : <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />}
                <Badge variant="info" size="sm">{log.event}</Badge>
                {log.statusCode && (
                  <span className={`text-xs font-mono ${log.success ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>
                    HTTP {log.statusCode}
                  </span>
                )}
                {log.duration && <span className="text-xs text-gray-400">{log.duration}ms</span>}
                {log.attempts > 1 && (
                  <Badge variant="warning" size="sm">{log.attempts} attempts</Badge>
                )}
                <span className="text-xs text-gray-400 ml-auto">{formatRelativeTime(log.createdAt)}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Create Modal */}
      <Modal
        isOpen={createModal}
        onClose={() => setCreateModal(false)}
        title="Add Webhook"
        subtitle="Configure a new webhook endpoint"
        size="md"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setCreateModal(false)}>Cancel</Button>
            <Button variant="primary" size="sm" onClick={handleCreate}>Create Webhook</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Endpoint URL</label>
            <input
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              placeholder="https://your-server.com/webhooks/paymock"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Events to Listen</label>
            <div className="space-y-2">
              {EVENTS.map((event) => (
                <label key={event.id} className="flex items-start gap-3 p-3 rounded-xl border border-gray-200 dark:border-gray-700 cursor-pointer hover:border-violet-300 dark:hover:border-violet-700 transition-colors">
                  <input
                    type="checkbox"
                    checked={selectedEvents.includes(event.id)}
                    onChange={() => toggleEvent(event.id)}
                    className="mt-0.5 accent-violet-600"
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{event.label}</p>
                    <p className="text-xs text-gray-400">{event.description}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>
      </Modal>

      {/* Delete Modal */}
      <Modal
        isOpen={!!deleteModal}
        onClose={() => setDeleteModal(null)}
        title="Delete Webhook"
        size="sm"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setDeleteModal(null)}>Cancel</Button>
            <Button variant="danger" size="sm" onClick={() => { deleteModal && deleteWebhook(deleteModal.id); setDeleteModal(null); toast.success('Webhook deleted'); }}>Delete</Button>
          </>
        }
      >
        <div className="text-center py-2">
          <div className="w-14 h-14 bg-red-50 dark:bg-red-900/20 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Trash2 className="w-7 h-7 text-red-500" />
          </div>
          <p className="text-gray-700 dark:text-gray-300 text-sm">
            Delete webhook endpoint <strong className="font-mono text-xs">{deleteModal?.url}</strong>? This cannot be undone.
          </p>
        </div>
      </Modal>

      {/* Simulate Modal */}
      <Modal
        isOpen={!!simulateModal}
        onClose={() => setSimulateModal(null)}
        title="Simulate Webhook"
        subtitle="Send a test event to this endpoint"
        size="sm"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setSimulateModal(null)}>Cancel</Button>
            <Button
              variant="primary"
              size="sm"
              loading={isSimulating}
              icon={<Play className="w-4 h-4" />}
              onClick={() => simulateModal && handleSimulate(simulateModal)}
            >
              Send Test Event
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Select an event to simulate sending to <code className="text-xs font-mono">{simulateModal?.url}</code>
          </p>
          <div className="space-y-2">
            {EVENTS.map((event) => (
              <label key={event.id} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                simEvent === event.id
                  ? 'border-violet-400 bg-violet-50 dark:bg-violet-900/20 dark:border-violet-600'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
              }`}>
                <input
                  type="radio"
                  checked={simEvent === event.id}
                  onChange={() => setSimEvent(event.id)}
                  className="accent-violet-600"
                />
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{event.label}</p>
                  <p className="text-xs text-gray-400 font-mono">{event.id}</p>
                </div>
              </label>
            ))}
          </div>
        </div>
      </Modal>
    </div>
  );
};
