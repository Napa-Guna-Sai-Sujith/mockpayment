import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  CreditCard, Smartphone, Building2, Wallet, CheckCircle, XCircle,
  Copy, ChevronDown, ChevronUp, Zap, Info
} from 'lucide-react';
import { usePaymentStore } from '../../store/paymentStore';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Transaction, Currency, CURRENCIES, TEST_CARDS, PaymentMethod, CreatePaymentPayload } from '../../types';
import { formatCurrency, copyToClipboard } from '../../utils/helpers';
import toast from 'react-hot-toast';

type PaymentFormData = {
  amount: string;
  currency: Currency;
  description: string;
  customerEmail: string;
  merchantName: string;
  cardNumber: string;
  cardExpiry: string;
  cardCvc: string;
  cardName: string;
  upiId: string;
  bankAccount: string;
};

const METHOD_CONFIG = [
  { id: 'card' as PaymentMethod, icon: CreditCard, label: 'Credit/Debit Card', description: 'Visa, Mastercard, Amex' },
  { id: 'wallet' as PaymentMethod, icon: Wallet, label: 'Digital Wallet', description: 'Apple Pay, Google Pay' },
  { id: 'bank' as PaymentMethod, icon: Building2, label: 'Bank Transfer', description: 'ACH, Wire Transfer' },
  { id: 'upi' as PaymentMethod, icon: Smartphone, label: 'UPI', description: 'BHIM, GPay, PhonePe' },
];

export const NewPaymentPage: React.FC = () => {
  const [method, setMethod] = useState<PaymentMethod>('card');
  const [result, setResult] = useState<Transaction | null>(null);
  const [showTestCards, setShowTestCards] = useState(false);
  const { createPayment, isProcessing } = usePaymentStore();
  const navigate = useNavigate();

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<PaymentFormData>({
    defaultValues: { currency: 'USD', description: 'Test Payment', customerEmail: 'customer@example.com', merchantName: 'Test Merchant' }
  });

  const onSubmit = async (data: PaymentFormData) => {
    try {
      const payload: CreatePaymentPayload = {
        amount: parseFloat(data.amount),
        currency: data.currency,
        method,
        description: data.description,
        customerEmail: data.customerEmail,
        merchantName: data.merchantName,
        ...(method === 'card' && {
          cardNumber: data.cardNumber,
          cardExpiry: data.cardExpiry,
          cardCvc: data.cardCvc,
          cardName: data.cardName,
        }),
        ...(method === 'upi' && { upiId: data.upiId }),
        ...(method === 'bank' && { bankAccount: data.bankAccount }),
      };
      const txn = await createPayment(payload);
      setResult(txn);
      if (txn.status === 'success') {
        toast.success('Payment processed successfully!');
      } else {
        toast.error('Payment failed – check test card scenario');
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Payment failed');
    }
  };

  const formatCardInput = (value: string) => {
    return value.replace(/\D/g, '').substring(0, 16).replace(/(.{4})/g, '$1 ').trim();
  };

  const formatExpiryInput = (value: string) => {
    const digits = value.replace(/\D/g, '').substring(0, 4);
    if (digits.length >= 2) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  };

  if (result) {
    return (
      <div className="max-w-lg mx-auto">
        <Card padding="lg" className="text-center">
          <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 ${
            result.status === 'success' ? 'bg-emerald-50 dark:bg-emerald-900/20' : 'bg-red-50 dark:bg-red-900/20'
          }`}>
            {result.status === 'success' ? (
              <CheckCircle className="w-10 h-10 text-emerald-500" />
            ) : (
              <XCircle className="w-10 h-10 text-red-500" />
            )}
          </div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
            {result.status === 'success' ? 'Payment Successful!' : 'Payment Failed'}
          </h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
            {result.status === 'success'
              ? `${formatCurrency(result.amount, result.currency)} was charged successfully`
              : 'The payment was declined. Try a success test card.'}
          </p>

          <div className="text-left space-y-3 mb-6">
            {[
              ['Transaction ID', result.transactionId],
              ['Amount', formatCurrency(result.amount, result.currency)],
              ['Method', result.method],
              ['Customer', result.customerEmail],
              ['Status', result.status.toUpperCase()],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-800">
                <span className="text-sm text-gray-500 dark:text-gray-400">{k}</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">{v}</span>
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => { setResult(null); }}
              className="flex-1"
            >
              New Payment
            </Button>
            <Button
              variant="primary"
              onClick={() => navigate('/transactions')}
              className="flex-1"
            >
              View Transactions
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Test Cards Reference */}
      <Card padding="none" className="overflow-hidden">
        <button
          onClick={() => setShowTestCards(!showTestCards)}
          className="w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
        >
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-violet-50 dark:bg-violet-900/20 rounded-lg flex items-center justify-center">
              <Info className="w-4 h-4 text-violet-600 dark:text-violet-400" />
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold text-gray-900 dark:text-white">Test Card Numbers</p>
              <p className="text-xs text-gray-400">Click to view test scenarios</p>
            </div>
          </div>
          {showTestCards ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </button>
        {showTestCards && (
          <div className="px-4 pb-4 border-t border-gray-100 dark:border-gray-800">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
              {TEST_CARDS.map((card) => (
                <button
                  key={card.number}
                  onClick={async () => {
                    setValue('cardNumber', card.number);
                    setMethod('card');
                    await copyToClipboard(card.number.replace(/\s/g, ''));
                    toast.success(`${card.brand} ${card.scenario} card copied!`);
                  }}
                  className="flex items-start gap-3 p-3 rounded-xl border border-gray-100 dark:border-gray-800 hover:border-violet-200 dark:hover:border-violet-700 hover:bg-violet-50/50 dark:hover:bg-violet-900/10 text-left transition-colors group"
                >
                  <div className={`w-7 h-7 rounded-lg ${card.color} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                    <CreditCard className="w-3.5 h-3.5 text-white" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">{card.brand}</span>
                      <Badge variant={card.scenario === 'Success' ? 'success' : 'danger'} size="sm">
                        {card.scenario}
                      </Badge>
                    </div>
                    <code className="text-xs text-gray-400 font-mono">{card.number}</code>
                    <p className="text-xs text-gray-400 mt-0.5">{card.description}</p>
                  </div>
                  <Copy className="w-3.5 h-3.5 text-gray-300 group-hover:text-violet-500 ml-auto flex-shrink-0 mt-1" />
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-3 flex items-center gap-1.5">
              <span>💡</span>
              Use any future expiry (e.g., 12/28) and any 3-digit CVC (e.g., 123)
            </p>
          </div>
        )}
      </Card>

      {/* Payment Form */}
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="space-y-4">
          {/* Payment Method Selection */}
          <Card>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Payment Method</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {METHOD_CONFIG.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMethod(m.id)}
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all ${
                    method === m.id
                      ? 'border-violet-500 bg-violet-50 dark:bg-violet-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                >
                  <m.icon className={`w-5 h-5 ${method === m.id ? 'text-violet-600 dark:text-violet-400' : 'text-gray-400'}`} />
                  <div className="text-center">
                    <p className={`text-xs font-medium ${method === m.id ? 'text-violet-700 dark:text-violet-300' : 'text-gray-600 dark:text-gray-400'}`}>
                      {m.label}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </Card>

          {/* Amount & Currency */}
          <Card>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Payment Details</h3>
            <div className="grid grid-cols-3 gap-3 mb-3">
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Amount</label>
                <input
                  {...register('amount', {
                    required: 'Amount is required',
                    min: { value: 0.01, message: 'Minimum $0.01' },
                    pattern: { value: /^\d+(\.\d{1,2})?$/, message: 'Invalid amount' },
                  })}
                  type="number"
                  step="0.01"
                  placeholder="100.00"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                />
                {errors.amount && <p className="mt-1 text-xs text-red-500">{errors.amount.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Currency</label>
                <select
                  {...register('currency')}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                >
                  {Object.entries(CURRENCIES).map(([code, info]) => (
                    <option key={code} value={code}>{info.flag} {code}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Description</label>
                <input
                  {...register('description', { required: 'Description is required' })}
                  type="text"
                  placeholder="Product purchase"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Customer Email</label>
                <input
                  {...register('customerEmail', { required: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ })}
                  type="email"
                  placeholder="customer@example.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                />
              </div>
            </div>
          </Card>

          {/* Method-specific fields */}
          {method === 'card' && (
            <Card>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Card Information</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Card Number</label>
                  <div className="relative">
                    <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      {...register('cardNumber', { required: method === 'card' })}
                      type="text"
                      placeholder="4242 4242 4242 4242"
                      maxLength={19}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm font-mono"
                      onChange={(e) => setValue('cardNumber', formatCardInput(e.target.value))}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-1">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Expiry</label>
                    <input
                      {...register('cardExpiry', { required: method === 'card' })}
                      type="text"
                      placeholder="MM/YY"
                      maxLength={5}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm font-mono"
                      onChange={(e) => setValue('cardExpiry', formatExpiryInput(e.target.value))}
                    />
                  </div>
                  <div className="col-span-1">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">CVC</label>
                    <input
                      {...register('cardCvc', { required: method === 'card' })}
                      type="text"
                      placeholder="123"
                      maxLength={4}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm font-mono"
                    />
                  </div>
                  <div className="col-span-1">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Name</label>
                    <input
                      {...register('cardName')}
                      type="text"
                      placeholder="John Doe"
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                    />
                  </div>
                </div>
              </div>
            </Card>
          )}

          {method === 'upi' && (
            <Card>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3">UPI Details</h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">UPI ID</label>
                <div className="relative">
                  <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    {...register('upiId', { required: method === 'upi' })}
                    type="text"
                    placeholder="user@paytm"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                  />
                </div>
              </div>
            </Card>
          )}

          {method === 'bank' && (
            <Card>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Bank Transfer</h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Account Number</label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    {...register('bankAccount', { required: method === 'bank' })}
                    type="text"
                    placeholder="XXXX-XXXX-XXXX"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                  />
                </div>
              </div>
            </Card>
          )}

          {method === 'wallet' && (
            <Card>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Digital Wallet</h3>
              <div className="grid grid-cols-3 gap-3">
                {['Apple Pay', 'Google Pay', 'PayPal'].map((w) => (
                  <div key={w} className="p-3 border border-gray-200 dark:border-gray-700 rounded-xl text-center cursor-pointer hover:border-violet-300 dark:hover:border-violet-700 transition-colors">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{w}</p>
                  </div>
                ))}
              </div>
              <p className="text-xs text-gray-400 mt-2">
                All wallet payments succeed in test mode
              </p>
            </Card>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={isProcessing}
            className="w-full py-4 bg-gradient-to-r from-violet-600 to-purple-600 text-white font-bold rounded-2xl hover:from-violet-700 hover:to-purple-700 transition-all shadow-lg shadow-violet-900/20 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-3 text-base"
          >
            {isProcessing ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Processing Payment...
              </>
            ) : (
              <>
                <Zap className="w-5 h-5" />
                Process Test Payment
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
