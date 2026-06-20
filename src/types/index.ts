// ─── Auth Types ───────────────────────────────────────────────────────────────
export interface User {
  id: string;
  name: string;
  email: string;
  company?: string;
  createdAt: string;
  plan: 'free' | 'pro' | 'enterprise';
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// ─── API Key Types ────────────────────────────────────────────────────────────
export interface ApiKey {
  id: string;
  name: string;
  publishableKey: string;
  secretKey: string;
  mode: 'test' | 'live';
  createdAt: string;
  lastUsed?: string;
  isActive: boolean;
}

// ─── Currency Types ───────────────────────────────────────────────────────────
export type Currency = 'USD' | 'EUR' | 'GBP' | 'INR' | 'JPY' | 'AUD' | 'CAD';

export const CURRENCIES: Record<Currency, { symbol: string; name: string; flag: string }> = {
  USD: { symbol: '$', name: 'US Dollar', flag: '🇺🇸' },
  EUR: { symbol: '€', name: 'Euro', flag: '🇪🇺' },
  GBP: { symbol: '£', name: 'British Pound', flag: '🇬🇧' },
  INR: { symbol: '₹', name: 'Indian Rupee', flag: '🇮🇳' },
  JPY: { symbol: '¥', name: 'Japanese Yen', flag: '🇯🇵' },
  AUD: { symbol: 'A$', name: 'Australian Dollar', flag: '🇦🇺' },
  CAD: { symbol: 'C$', name: 'Canadian Dollar', flag: '🇨🇦' },
};

export const EXCHANGE_RATES: Record<Currency, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  INR: 83.12,
  JPY: 149.50,
  AUD: 1.53,
  CAD: 1.36,
};

// ─── Payment Types ────────────────────────────────────────────────────────────
export type PaymentMethod = 'card' | 'wallet' | 'bank' | 'upi';
export type TransactionStatus = 'success' | 'failed' | 'pending' | 'refunded';

export interface Transaction {
  id: string;
  transactionId: string;
  amount: number;
  currency: Currency;
  amountUSD: number;
  method: PaymentMethod;
  status: TransactionStatus;
  description: string;
  merchantName: string;
  customerEmail: string;
  cardLast4?: string;
  createdAt: string;
  updatedAt: string;
  refundedAt?: string;
  refundAmount?: number;
  metadata?: Record<string, string>;
  webhookDelivered?: boolean;
}

export interface CreatePaymentPayload {
  amount: number;
  currency: Currency;
  method: PaymentMethod;
  description: string;
  customerEmail: string;
  cardNumber?: string;
  cardExpiry?: string;
  cardCvc?: string;
  cardName?: string;
  upiId?: string;
  bankAccount?: string;
  merchantName?: string;
  metadata?: Record<string, string>;
}

// ─── Wallet Types ─────────────────────────────────────────────────────────────
export interface WalletBalance {
  currency: Currency;
  amount: number;
}

export interface Wallet {
  balances: WalletBalance[];
  totalUSD: number;
}

// ─── Webhook Types ────────────────────────────────────────────────────────────
export type WebhookEvent =
  | 'payment.success'
  | 'payment.failed'
  | 'payment.refunded'
  | 'payment.pending';

export interface Webhook {
  id: string;
  url: string;
  events: WebhookEvent[];
  secret: string;
  isActive: boolean;
  createdAt: string;
  lastTriggered?: string;
  successCount: number;
  failureCount: number;
}

export interface WebhookLog {
  id: string;
  webhookId: string;
  event: WebhookEvent;
  payload: Record<string, unknown>;
  statusCode?: number;
  response?: string;
  duration?: number;
  success: boolean;
  createdAt: string;
  attempts: number;
}

// ─── Analytics Types ──────────────────────────────────────────────────────────
export interface AnalyticsSummary {
  totalRevenue: number;
  totalTransactions: number;
  successRate: number;
  avgTransactionValue: number;
  revenueChange: number;
  transactionsChange: number;
  successRateChange: number;
  avgValueChange: number;
}

export interface ChartDataPoint {
  date: string;
  revenue: number;
  transactions: number;
  failed: number;
}

export interface PaymentMethodBreakdown {
  method: PaymentMethod;
  count: number;
  revenue: number;
  percentage: number;
}

// ─── Test Cards ───────────────────────────────────────────────────────────────
export interface TestCard {
  number: string;
  brand: string;
  scenario: string;
  description: string;
  color: string;
}

export const TEST_CARDS: TestCard[] = [
  {
    number: '4242 4242 4242 4242',
    brand: 'Visa',
    scenario: 'Success',
    description: 'Always succeeds',
    color: 'bg-blue-500',
  },
  {
    number: '4000 0000 0000 0002',
    brand: 'Visa',
    scenario: 'Declined',
    description: 'Always declined',
    color: 'bg-red-500',
  },
  {
    number: '4000 0000 0000 9995',
    brand: 'Visa',
    scenario: 'Insufficient Funds',
    description: 'Insufficient funds',
    color: 'bg-orange-500',
  },
  {
    number: '5555 5555 5555 4444',
    brand: 'Mastercard',
    scenario: 'Success',
    description: 'Always succeeds',
    color: 'bg-yellow-600',
  },
  {
    number: '3782 822463 10005',
    brand: 'Amex',
    scenario: 'Success',
    description: 'Always succeeds',
    color: 'bg-green-600',
  },
  {
    number: '4000 0000 0000 3220',
    brand: 'Visa',
    scenario: '3D Secure',
    description: 'Requires authentication',
    color: 'bg-purple-500',
  },
  {
    number: '4000 0000 0000 0069',
    brand: 'Visa',
    scenario: 'Expired Card',
    description: 'Expired card error',
    color: 'bg-gray-500',
  },
  {
    number: '4000 0000 0000 0127',
    brand: 'Visa',
    scenario: 'Incorrect CVC',
    description: 'Incorrect CVC error',
    color: 'bg-pink-500',
  },
];
