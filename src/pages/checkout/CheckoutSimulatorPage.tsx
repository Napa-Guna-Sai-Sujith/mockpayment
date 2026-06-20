import React, { useState } from 'react';
import {
  ShoppingCart, CreditCard, CheckCircle, XCircle, Zap, Package,
  Truck, ArrowLeft, Plus, Minus, Trash2, Star, Shield, Lock
} from 'lucide-react';
import { usePaymentStore } from '../../store/paymentStore';
import { useAuthStore } from '../../store/authStore';
import { Badge } from '../../components/ui/Badge';
import { Currency, CURRENCIES, TEST_CARDS } from '../../types';
import { formatCurrency, simulatePaymentResult } from '../../utils/helpers';
import toast from 'react-hot-toast';

interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  rating: number;
  qty: number;
}

const DEMO_PRODUCTS: Product[] = [
  { id: 'p1', name: 'React.js Masterclass', price: 2999, image: '📚', category: 'Course', rating: 4.8, qty: 0 },
  { id: 'p2', name: 'UI Component Library', price: 1499, image: '🎨', category: 'Tool', rating: 4.6, qty: 0 },
  { id: 'p3', name: 'Node.js API Boilerplate', price: 999, image: '⚡', category: 'Template', rating: 4.7, qty: 0 },
  { id: 'p4', name: 'MongoDB Atlas Credits', price: 500, image: '🗄️', category: 'Service', rating: 4.5, qty: 0 },
  { id: 'p5', name: 'Domain + SSL Bundle', price: 1999, image: '🌐', category: 'Hosting', rating: 4.9, qty: 0 },
  { id: 'p6', name: 'Dev Portfolio Template', price: 799, image: '🖥️', category: 'Template', rating: 4.4, qty: 0 },
];

type Step = 'shop' | 'cart' | 'checkout' | 'result';
type ResultType = { success: boolean; transactionId: string; amount: number; currency: Currency } | null;

const formatCardInput = (v: string) => v.replace(/\D/g, '').substring(0, 16).replace(/(.{4})/g, '$1 ').trim();
const formatExpiry = (v: string) => { const d = v.replace(/\D/g, '').substring(0, 4); return d.length >= 2 ? `${d.slice(0,2)}/${d.slice(2)}` : d; };

export const CheckoutSimulatorPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>(DEMO_PRODUCTS);
  const [step, setStep] = useState<Step>('shop');
  const [currency, setCurrency] = useState<Currency>('INR');
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [expiry, setExpiry] = useState('12/28');
  const [cvc, setCvc] = useState('123');
  const [cardName, setCardName] = useState('Test User');
  const [email, setEmail] = useState('customer@demo.com');
  const [result, setResult] = useState<ResultType>(null);
  const { createPayment, isProcessing } = usePaymentStore();
  const { user } = useAuthStore();

  const cartItems = products.filter(p => p.qty > 0);
  const subtotal = cartItems.reduce((s, p) => s + p.price * p.qty, 0);
  const tax = Math.round(subtotal * 0.18);
  const total = subtotal + tax;

  const addToCart = (id: string) => setProducts(p => p.map(prod => prod.id === id ? { ...prod, qty: prod.qty + 1 } : prod));
  const removeFromCart = (id: string) => setProducts(p => p.map(prod => prod.id === id ? { ...prod, qty: Math.max(0, prod.qty - 1) } : prod));
  const deleteFromCart = (id: string) => setProducts(p => p.map(prod => prod.id === id ? { ...prod, qty: 0 } : prod));

  const handlePayment = async () => {
    if (!email || !cardNumber || !expiry || !cvc) { toast.error('Fill all fields'); return; }
    try {
      const txn = await createPayment({
        amount: total,
        currency,
        method: 'card',
        description: `${cartItems.length} item order — ${cartItems.map(i => i.name).join(', ')}`,
        customerEmail: email,
        merchantName: user?.company || 'Demo Store',
        cardNumber: cardNumber.replace(/\s/g, ''),
        cardExpiry: expiry,
        cardCvc: cvc,
        cardName,
        metadata: { itemCount: String(cartItems.length), source: 'checkout-simulator' },
      });
      setResult({ success: txn.status === 'success', transactionId: txn.transactionId, amount: total, currency });
      setStep('result');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Payment failed');
    }
  };

  const reset = () => {
    setProducts(DEMO_PRODUCTS);
    setStep('shop');
    setResult(null);
    setCardNumber('4242 4242 4242 4242');
  };

  // ─── Shop Step ───────────────────────────────────────────────────────────────
  if (step === 'shop') return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">🛒 Demo Store</h2>
          <p className="text-sm text-gray-400">A simulated e-commerce checkout experience</p>
        </div>
        <div className="flex items-center gap-3">
          <select value={currency} onChange={e => setCurrency(e.target.value as Currency)}
            className="text-sm border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 focus:outline-none">
            {Object.entries(CURRENCIES).map(([code, info]) => (
              <option key={code} value={code}>{info.flag} {code}</option>
            ))}
          </select>
          <button
            onClick={() => cartItems.length ? setStep('cart') : toast.error('Add items to cart')}
            className="relative flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm font-semibold transition-colors"
          >
            <ShoppingCart className="w-4 h-4" />
            Cart
            {cartItems.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                {cartItems.reduce((s, p) => s + p.qty, 0)}
              </span>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.map(product => (
          <div key={product.id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-md transition-all">
            <div className="h-32 bg-gradient-to-br from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20 flex items-center justify-center">
              <span className="text-5xl">{product.image}</span>
            </div>
            <div className="p-4">
              <Badge variant="info" size="sm" className="mb-2">{product.category}</Badge>
              <h3 className="font-bold text-gray-900 dark:text-white text-sm mb-1">{product.name}</h3>
              <div className="flex items-center gap-1 mb-3">
                <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                <span className="text-xs text-gray-500">{product.rating}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-900 dark:text-white">{formatCurrency(product.price, currency)}</span>
                {product.qty === 0 ? (
                  <button onClick={() => addToCart(product.id)}
                    className="flex items-center gap-1 px-3 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-xs font-semibold transition-colors">
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button onClick={() => removeFromCart(product.id)} className="w-7 h-7 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-700">
                      <Minus className="w-3.5 h-3.5 text-gray-600 dark:text-gray-400" />
                    </button>
                    <span className="w-5 text-center text-sm font-bold text-gray-900 dark:text-white">{product.qty}</span>
                    <button onClick={() => addToCart(product.id)} className="w-7 h-7 bg-violet-600 rounded-lg flex items-center justify-center hover:bg-violet-700">
                      <Plus className="w-3.5 h-3.5 text-white" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Test card tip */}
      <div className="bg-violet-50 dark:bg-violet-900/20 border border-violet-200 dark:border-violet-700 rounded-2xl p-4">
        <p className="text-sm font-semibold text-violet-700 dark:text-violet-400 mb-2">💡 Test Card Numbers</p>
        <div className="flex flex-wrap gap-3">
          {TEST_CARDS.slice(0, 3).map(c => (
            <div key={c.number} className="flex items-center gap-2 text-xs">
              <code className="bg-white dark:bg-gray-900 px-2 py-1 rounded-lg font-mono text-violet-600 dark:text-violet-400 border border-violet-200 dark:border-violet-700">{c.number}</code>
              <Badge variant={c.scenario === 'Success' ? 'success' : 'danger'} size="sm">{c.scenario}</Badge>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // ─── Cart Step ───────────────────────────────────────────────────────────────
  if (step === 'cart') return (
    <div className="max-w-2xl space-y-4">
      <button onClick={() => setStep('shop')} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Continue Shopping
      </button>
      <h2 className="text-lg font-bold text-gray-900 dark:text-white">Your Cart ({cartItems.reduce((s, p) => s + p.qty, 0)} items)</h2>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        {cartItems.map((item, i) => (
          <div key={item.id} className={`flex items-center gap-4 p-4 ${i > 0 ? 'border-t border-gray-100 dark:border-gray-800' : ''}`}>
            <div className="w-14 h-14 bg-violet-50 dark:bg-violet-900/20 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">
              {item.image}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900 dark:text-white text-sm">{item.name}</p>
              <p className="text-xs text-gray-400">{item.category}</p>
              <p className="text-sm font-bold text-violet-600 dark:text-violet-400 mt-0.5">{formatCurrency(item.price, currency)}</p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button onClick={() => removeFromCart(item.id)} className="w-7 h-7 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
                <Minus className="w-3 h-3 text-gray-600 dark:text-gray-400" />
              </button>
              <span className="w-6 text-center font-bold text-sm text-gray-900 dark:text-white">{item.qty}</span>
              <button onClick={() => addToCart(item.id)} className="w-7 h-7 bg-violet-600 rounded-lg flex items-center justify-center">
                <Plus className="w-3 h-3 text-white" />
              </button>
              <button onClick={() => deleteFromCart(item.id)} className="ml-2 p-1.5 text-gray-400 hover:text-red-500 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <p className="font-bold text-gray-900 dark:text-white text-sm w-20 text-right flex-shrink-0">
              {formatCurrency(item.price * item.qty, currency)}
            </p>
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 space-y-2.5">
        <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
          <span>Subtotal</span><span>{formatCurrency(subtotal, currency)}</span>
        </div>
        <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
          <span>GST (18%)</span><span>{formatCurrency(tax, currency)}</span>
        </div>
        <div className="flex justify-between font-bold text-gray-900 dark:text-white border-t border-gray-100 dark:border-gray-800 pt-2.5">
          <span>Total</span><span>{formatCurrency(total, currency)}</span>
        </div>
        <button onClick={() => setStep('checkout')}
          className="w-full mt-2 py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2">
          <Lock className="w-4 h-4" /> Proceed to Checkout
        </button>
      </div>
    </div>
  );

  // ─── Checkout Step ───────────────────────────────────────────────────────────
  if (step === 'checkout') return (
    <div className="max-w-2xl space-y-4">
      <button onClick={() => setStep('cart')} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Cart
      </button>
      <h2 className="text-lg font-bold text-gray-900 dark:text-white">Secure Checkout</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Payment Form */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-violet-600 dark:text-violet-400" /> Card Details
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Email</label>
                <input value={email} onChange={e => setEmail(e.target.value)} type="email"
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Card Number</label>
                <input value={cardNumber} onChange={e => setCardNumber(formatCardInput(e.target.value))} maxLength={19}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-violet-500" />
                {cardNumber.replace(/\s/g, '').length >= 16 && (
                  <div className={`mt-1.5 flex items-center gap-1.5 text-xs font-medium ${simulatePaymentResult(cardNumber) === 'success' ? 'text-emerald-600' : 'text-red-500'}`}>
                    {simulatePaymentResult(cardNumber) === 'success'
                      ? <><CheckCircle className="w-3.5 h-3.5" /> This card will succeed</>
                      : <><XCircle className="w-3.5 h-3.5" /> This card will be declined</>}
                  </div>
                )}
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-1">
                  <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Expiry</label>
                  <input value={expiry} onChange={e => setExpiry(formatExpiry(e.target.value))} maxLength={5}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-violet-500" />
                </div>
                <div className="col-span-1">
                  <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">CVC</label>
                  <input value={cvc} onChange={e => setCvc(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-violet-500" />
                </div>
                <div className="col-span-1">
                  <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Name</label>
                  <input value={cardName} onChange={e => setCardName(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" />
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-400 justify-center">
            <Shield className="w-3.5 h-3.5 text-emerald-500" />
            Secured by PayMock · 256-bit TLS encryption
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 h-fit">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <Package className="w-4 h-4 text-violet-600 dark:text-violet-400" /> Order Summary
          </h3>
          <div className="space-y-2.5 mb-4">
            {cartItems.map(item => (
              <div key={item.id} className="flex items-center gap-2">
                <span className="text-lg">{item.image}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-700 dark:text-gray-300 truncate">{item.name}</p>
                  <p className="text-xs text-gray-400">×{item.qty}</p>
                </div>
                <p className="text-xs font-bold text-gray-900 dark:text-white">{formatCurrency(item.price * item.qty, currency)}</p>
              </div>
            ))}
          </div>
          <div className="border-t border-gray-100 dark:border-gray-800 pt-3 space-y-1.5">
            <div className="flex justify-between text-xs text-gray-500"><span>Subtotal</span><span>{formatCurrency(subtotal, currency)}</span></div>
            <div className="flex justify-between text-xs text-gray-500"><span>GST (18%)</span><span>{formatCurrency(tax, currency)}</span></div>
            <div className="flex justify-between font-black text-gray-900 dark:text-white border-t border-gray-100 dark:border-gray-800 pt-2 mt-1">
              <span>Total</span><span>{formatCurrency(total, currency)}</span>
            </div>
          </div>

          <button
            onClick={handlePayment}
            disabled={isProcessing}
            className="w-full mt-4 py-3.5 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-violet-900/20 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isProcessing ? (
              <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Processing...</>
            ) : (
              <><Zap className="w-4 h-4" /> Pay {formatCurrency(total, currency)}</>
            )}
          </button>

          <div className="flex items-center gap-2 mt-2.5 justify-center">
            <Truck className="w-3.5 h-3.5 text-emerald-500" />
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">Free instant delivery</p>
          </div>
        </div>
      </div>
    </div>
  );

  // ─── Result Step ─────────────────────────────────────────────────────────────
  return (
    <div className="max-w-md mx-auto text-center space-y-6">
      <div className={`w-24 h-24 rounded-full mx-auto flex items-center justify-center ${result?.success ? 'bg-emerald-100 dark:bg-emerald-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
        {result?.success
          ? <CheckCircle className="w-12 h-12 text-emerald-500" />
          : <XCircle className="w-12 h-12 text-red-500" />}
      </div>
      <div>
        <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2">
          {result?.success ? '🎉 Order Confirmed!' : 'Payment Failed'}
        </h2>
        <p className="text-gray-500 dark:text-gray-400">
          {result?.success
            ? `${formatCurrency(result.amount, result.currency)} charged successfully`
            : 'Your card was declined. Try 4242 4242 4242 4242 for success.'}
        </p>
      </div>
      {result?.success && (
        <div className="bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-200 dark:border-emerald-800 rounded-2xl p-5">
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Transaction ID</p>
          <code className="font-mono font-bold text-violet-700 dark:text-violet-400">{result.transactionId}</code>
          <div className="flex items-center justify-center gap-2 mt-3">
            <Truck className="w-4 h-4 text-emerald-600" />
            <p className="text-sm text-emerald-600 dark:text-emerald-400 font-medium">Your order is being processed!</p>
          </div>
        </div>
      )}
      <div className="flex gap-3 justify-center">
        <button onClick={reset} className="px-6 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl text-sm font-semibold hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
          Shop Again
        </button>
        <a href="/transactions" className="px-6 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm font-semibold transition-colors">
          View Transactions
        </a>
      </div>
    </div>
  );
};
