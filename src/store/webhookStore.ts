import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Webhook, WebhookLog, WebhookEvent } from '../types';
import { generateId, generateWebhookSecret } from '../utils/helpers';

interface WebhookStore {
  webhooks: Webhook[];
  logs: WebhookLog[];
  createWebhook: (url: string, events: WebhookEvent[]) => Webhook;
  updateWebhook: (id: string, data: Partial<Webhook>) => void;
  deleteWebhook: (id: string) => void;
  toggleWebhook: (id: string) => void;
  addLog: (log: Omit<WebhookLog, 'id' | 'createdAt'>) => void;
  simulateWebhook: (webhookId: string, event: WebhookEvent) => Promise<void>;
  clearLogs: (webhookId?: string) => void;
}

const generateSeedLogs = (): WebhookLog[] => {
  const events: WebhookEvent[] = ['payment.success', 'payment.failed', 'payment.refunded'];
  const logs: WebhookLog[] = [];
  const now = Date.now();

  for (let i = 0; i < 15; i++) {
    const success = Math.random() > 0.2;
    logs.push({
      id: generateId('log'),
      webhookId: 'wh_default',
      event: events[Math.floor(Math.random() * events.length)],
      payload: {
        type: 'payment.success',
        data: { transactionId: `TXN_${Date.now()}`, amount: 100 },
      },
      statusCode: success ? 200 : 500,
      response: success ? '{"status":"ok"}' : 'Internal Server Error',
      duration: Math.floor(50 + Math.random() * 300),
      success,
      createdAt: new Date(now - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
      attempts: success ? 1 : Math.floor(1 + Math.random() * 3),
    });
  }

  return logs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const useWebhookStore = create<WebhookStore>()(
  persist(
    (set, get) => ({
      webhooks: [
        {
          id: 'wh_default',
          url: 'https://your-server.com/webhooks/paymock',
          events: ['payment.success', 'payment.failed', 'payment.refunded'],
          secret: generateWebhookSecret(),
          isActive: true,
          createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          lastTriggered: new Date(Date.now() - 3600000).toISOString(),
          successCount: 42,
          failureCount: 3,
        },
      ],
      logs: generateSeedLogs(),

      createWebhook: (url: string, events: WebhookEvent[]): Webhook => {
        const newWebhook: Webhook = {
          id: generateId('wh'),
          url,
          events,
          secret: generateWebhookSecret(),
          isActive: true,
          createdAt: new Date().toISOString(),
          successCount: 0,
          failureCount: 0,
        };
        set((state) => ({ webhooks: [...state.webhooks, newWebhook] }));
        return newWebhook;
      },

      updateWebhook: (id: string, data: Partial<Webhook>) => {
        set((state) => ({
          webhooks: state.webhooks.map((w) => (w.id === id ? { ...w, ...data } : w)),
        }));
      },

      deleteWebhook: (id: string) => {
        set((state) => ({
          webhooks: state.webhooks.filter((w) => w.id !== id),
        }));
      },

      toggleWebhook: (id: string) => {
        set((state) => ({
          webhooks: state.webhooks.map((w) =>
            w.id === id ? { ...w, isActive: !w.isActive } : w
          ),
        }));
      },

      addLog: (logData: Omit<WebhookLog, 'id' | 'createdAt'>) => {
        const log: WebhookLog = {
          ...logData,
          id: generateId('log'),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          logs: [log, ...state.logs],
          webhooks: state.webhooks.map((w) => {
            if (w.id === log.webhookId) {
              return {
                ...w,
                lastTriggered: log.createdAt,
                successCount: log.success ? w.successCount + 1 : w.successCount,
                failureCount: !log.success ? w.failureCount + 1 : w.failureCount,
              };
            }
            return w;
          }),
        }));
      },

      simulateWebhook: async (webhookId: string, event: WebhookEvent): Promise<void> => {
        const { webhooks, addLog } = get();
        const webhook = webhooks.find((w) => w.id === webhookId);
        if (!webhook) throw new Error('Webhook not found');

        await new Promise((r) => setTimeout(r, 800 + Math.random() * 700));
        const success = Math.random() > 0.2;
        const duration = Math.floor(50 + Math.random() * 400);

        addLog({
          webhookId,
          event,
          payload: {
            type: event,
            created: Date.now(),
            data: {
              transactionId: `TXN_SIM_${Date.now()}`,
              amount: 100,
              currency: 'USD',
            },
          },
          statusCode: success ? 200 : 500,
          response: success ? '{"received":true}' : 'Connection refused',
          duration,
          success,
          attempts: 1,
        });
      },

      clearLogs: (webhookId?: string) => {
        set((state) => ({
          logs: webhookId ? state.logs.filter((l) => l.webhookId !== webhookId) : [],
        }));
      },
    }),
    {
      name: 'paymock-webhooks',
    }
  )
);
