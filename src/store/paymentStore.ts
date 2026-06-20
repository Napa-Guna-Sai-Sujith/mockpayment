import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  Transaction,
  CreatePaymentPayload,
  Wallet,
  Currency,
} from '../types';
import {
  generateId,
  generateTransactionId,
  simulatePaymentResult,
  convertToUSD,
} from '../utils/helpers';

interface PaymentStore {
  transactions: Transaction[];
  wallet: Wallet;
  isProcessing: boolean;
  createPayment: (payload: CreatePaymentPayload) => Promise<Transaction>;
  refundTransaction: (transactionId: string, amount?: number) => Promise<Transaction>;
  addWalletFunds: (amount: number, currency: Currency) => void;
  removeWalletFunds: (amount: number, currency: Currency) => void;
  getTransaction: (id: string) => Transaction | undefined;
  clearTransactions: () => void;
}

const defaultWallet: Wallet = {
  balances: [
    { currency: 'USD', amount: 10000 },
    { currency: 'EUR', amount: 5000 },
    { currency: 'GBP', amount: 3000 },
    { currency: 'INR', amount: 500000 },
    { currency: 'JPY', amount: 1000000 },
    { currency: 'AUD', amount: 8000 },
    { currency: 'CAD', amount: 7000 },
  ],
  totalUSD: 10000,
};

const computeTotalUSD = (balances: Wallet['balances']): number => {
  return balances.reduce((total, b) => {
    return total + convertToUSD(b.amount, b.currency);
  }, 0);
};

const generateSeedTransactions = (): Transaction[] => {
  const methods = ['card', 'wallet', 'bank', 'upi'] as const;
  const currencies = ['USD', 'EUR', 'GBP', 'INR'] as const;
  const statuses = ['success', 'success', 'success', 'failed', 'refunded'] as const;
  const merchants = ['Acme Corp', 'TechStore', 'CloudServices', 'DesignHub', 'DevTools Inc'];
  const descriptions = ['Software License', 'API Credits', 'Monthly Subscription', 'One-time Purchase', 'Consulting Fee'];

  const txns: Transaction[] = [];
  const now = Date.now();

  for (let i = 0; i < 40; i++) {
    const currency = currencies[Math.floor(Math.random() * currencies.length)];
    const amount = Math.round((20 + Math.random() * 980) * 100) / 100;
    const amountUSD = convertToUSD(amount, currency);
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const createdAt = new Date(now - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString();
    const method = methods[Math.floor(Math.random() * methods.length)];

    txns.push({
      id: generateId('txn'),
      transactionId: generateTransactionId(),
      amount,
      currency,
      amountUSD: Math.round(amountUSD * 100) / 100,
      method,
      status,
      description: descriptions[Math.floor(Math.random() * descriptions.length)],
      merchantName: merchants[Math.floor(Math.random() * merchants.length)],
      customerEmail: `customer${i + 1}@example.com`,
      cardLast4: method === 'card' ? String(Math.floor(1000 + Math.random() * 9000)) : undefined,
      createdAt,
      updatedAt: createdAt,
      refundedAt: status === 'refunded' ? new Date(new Date(createdAt).getTime() + 3600000).toISOString() : undefined,
      refundAmount: status === 'refunded' ? amount : undefined,
      webhookDelivered: Math.random() > 0.1,
    });
  }

  return txns.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const usePaymentStore = create<PaymentStore>()(
  persist(
    (set, get) => ({
      transactions: generateSeedTransactions(),
      wallet: defaultWallet,
      isProcessing: false,

      createPayment: async (payload: CreatePaymentPayload): Promise<Transaction> => {
        set({ isProcessing: true });
        await new Promise((r) => setTimeout(r, 1500 + Math.random() * 1000));

        const status = simulatePaymentResult(payload.cardNumber);
        const amountUSD = convertToUSD(payload.amount, payload.currency);

        const transaction: Transaction = {
          id: generateId('txn'),
          transactionId: generateTransactionId(),
          amount: payload.amount,
          currency: payload.currency,
          amountUSD: Math.round(amountUSD * 100) / 100,
          method: payload.method,
          status,
          description: payload.description,
          merchantName: payload.merchantName || 'PayMock Test',
          customerEmail: payload.customerEmail,
          cardLast4: payload.cardNumber ? payload.cardNumber.replace(/\s/g, '').slice(-4) : undefined,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          metadata: payload.metadata,
          webhookDelivered: false,
        };

        // Deduct from wallet on success
        if (status === 'success') {
          const { wallet } = get();
          const updatedBalances = wallet.balances.map((b) => {
            if (b.currency === payload.currency) {
              return { ...b, amount: Math.max(0, b.amount - payload.amount) };
            }
            return b;
          });
          const totalUSD = computeTotalUSD(updatedBalances);
          set({ wallet: { balances: updatedBalances, totalUSD } });
        }

        set((state) => ({
          transactions: [transaction, ...state.transactions],
          isProcessing: false,
        }));

        return transaction;
      },

      refundTransaction: async (transactionId: string, amount?: number): Promise<Transaction> => {
        set({ isProcessing: true });
        await new Promise((r) => setTimeout(r, 1000));

        const { transactions, wallet } = get();
        const txn = transactions.find((t) => t.id === transactionId || t.transactionId === transactionId);

        if (!txn) {
          set({ isProcessing: false });
          throw new Error('Transaction not found');
        }
        if (txn.status === 'refunded') {
          set({ isProcessing: false });
          throw new Error('Transaction already refunded');
        }
        if (txn.status !== 'success') {
          set({ isProcessing: false });
          throw new Error('Only successful transactions can be refunded');
        }

        const refundAmount = amount ?? txn.amount;
        const updatedTxn: Transaction = {
          ...txn,
          status: 'refunded',
          refundedAt: new Date().toISOString(),
          refundAmount,
          updatedAt: new Date().toISOString(),
        };

        // Add back to wallet
        const updatedBalances = wallet.balances.map((b) => {
          if (b.currency === txn.currency) {
            return { ...b, amount: b.amount + refundAmount };
          }
          return b;
        });
        const totalUSD = computeTotalUSD(updatedBalances);

        set((state) => ({
          transactions: state.transactions.map((t) =>
            t.id === transactionId || t.transactionId === transactionId ? updatedTxn : t
          ),
          wallet: { balances: updatedBalances, totalUSD },
          isProcessing: false,
        }));

        return updatedTxn;
      },

      addWalletFunds: (amount: number, currency: Currency) => {
        const { wallet } = get();
        const updatedBalances = wallet.balances.map((b) => {
          if (b.currency === currency) {
            return { ...b, amount: b.amount + amount };
          }
          return b;
        });
        const totalUSD = computeTotalUSD(updatedBalances);
        set({ wallet: { balances: updatedBalances, totalUSD } });
      },

      removeWalletFunds: (amount: number, currency: Currency) => {
        const { wallet } = get();
        const updatedBalances = wallet.balances.map((b) => {
          if (b.currency === currency) {
            return { ...b, amount: Math.max(0, b.amount - amount) };
          }
          return b;
        });
        const totalUSD = computeTotalUSD(updatedBalances);
        set({ wallet: { balances: updatedBalances, totalUSD } });
      },

      getTransaction: (id: string) => {
        const { transactions } = get();
        return transactions.find((t) => t.id === id || t.transactionId === id);
      },

      clearTransactions: () => {
        set({ transactions: [] });
      },
    }),
    {
      name: 'paymock-payments',
    }
  )
);
