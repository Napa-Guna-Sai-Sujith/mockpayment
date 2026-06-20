import { Currency, EXCHANGE_RATES } from '../types';

// ─── ID Generation ────────────────────────────────────────────────────────────
export const generateId = (prefix: string = ''): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = prefix ? `${prefix}_` : '';
  for (let i = 0; i < 24; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

export const generateTransactionId = (): string => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `TXN_${timestamp}_${random}`;
};

export const generateApiKey = (type: 'pk' | 'sk', mode: 'test' | 'live'): string => {
  const prefix = `${type}_${mode}`;
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let key = `${prefix}_`;
  for (let i = 0; i < 32; i++) {
    key += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return key;
};

export const generateWebhookSecret = (): string => {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let secret = 'whsec_';
  for (let i = 0; i < 32; i++) {
    secret += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return secret;
};

// ─── Currency Helpers ─────────────────────────────────────────────────────────
export const convertToUSD = (amount: number, currency: Currency): number => {
  return amount / EXCHANGE_RATES[currency];
};

export const convertFromUSD = (amountUSD: number, currency: Currency): number => {
  return amountUSD * EXCHANGE_RATES[currency];
};

export const formatCurrency = (amount: number, currency: Currency): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: currency === 'JPY' ? 0 : 2,
    maximumFractionDigits: currency === 'JPY' ? 0 : 2,
  }).format(amount);
};

export const formatUSD = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(amount);
};

// ─── Date Helpers ─────────────────────────────────────────────────────────────
export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

export const formatDateShort = (dateString: string): string => {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
};

export const formatRelativeTime = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDateShort(dateString);
};

// ─── Payment Simulation ───────────────────────────────────────────────────────
export const simulatePaymentResult = (cardNumber?: string): 'success' | 'failed' => {
  if (!cardNumber) return 'success';
  const cleaned = cardNumber.replace(/\s/g, '');
  const failCards = ['4000000000000002', '4000000000009995', '4000000000000069', '4000000000000127'];
  if (failCards.includes(cleaned)) return 'failed';
  return 'success';
};

export const maskApiKey = (key: string): string => {
  if (key.length <= 12) return key;
  const prefix = key.substring(0, 12);
  const suffix = key.substring(key.length - 4);
  return `${prefix}${'•'.repeat(16)}${suffix}`;
};

export const maskCardNumber = (cardNumber: string): string => {
  const cleaned = cardNumber.replace(/\s/g, '');
  return `•••• •••• •••• ${cleaned.slice(-4)}`;
};

// ─── Chart Data Generation ────────────────────────────────────────────────────
export const generateChartData = (days: number = 30) => {
  const data = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dayOfWeek = date.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const baseTx = isWeekend ? 8 : 20;
    const transactions = Math.floor(baseTx + Math.random() * 15);
    const failed = Math.floor(Math.random() * 3);
    const revenue = transactions * (50 + Math.random() * 200);
    data.push({
      date: new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date),
      revenue: Math.round(revenue * 100) / 100,
      transactions,
      failed,
    });
  }
  return data;
};

// ─── Copy to Clipboard ────────────────────────────────────────────────────────
export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const el = document.createElement('textarea');
    el.value = text;
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
    return true;
  }
};

// ─── Validation ───────────────────────────────────────────────────────────────
export const isValidEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

export const isValidCardNumber = (number: string): boolean => {
  const cleaned = number.replace(/\s/g, '');
  return /^\d{13,19}$/.test(cleaned);
};

export const isValidUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

// ─── HMAC Signature (mock) ────────────────────────────────────────────────────
export const generateHmacSignature = (payload: string, secret: string): string => {
  // Mock HMAC - in production use crypto.createHmac
  const combined = `${payload}${secret}`;
  let hash = 0;
  for (let i = 0; i < combined.length; i++) {
    const char = combined.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return `sha256=${Math.abs(hash).toString(16).padStart(64, '0')}`;
};

// ─── Class Names ──────────────────────────────────────────────────────────────
export const cn = (...classes: (string | undefined | null | false)[]): string => {
  return classes.filter(Boolean).join(' ');
};
