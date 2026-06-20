import React, { useState } from 'react';
import { Plus, Minus, TrendingUp, Wallet, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { usePaymentStore } from '../../store/paymentStore';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Currency, CURRENCIES, EXCHANGE_RATES } from '../../types';
import { formatCurrency, formatRelativeTime } from '../../utils/helpers';
import toast from 'react-hot-toast';

export const WalletPage: React.FC = () => {
  const { wallet, transactions, addWalletFunds, removeWalletFunds } = usePaymentStore();
  const [addModal, setAddModal] = useState(false);
  const [removeModal, setRemoveModal] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState<Currency>('USD');
  const [fundAmount, setFundAmount] = useState('');

  const handleAdd = () => {
    const amt = parseFloat(fundAmount);
    if (isNaN(amt) || amt <= 0) { toast.error('Enter a valid amount'); return; }
    addWalletFunds(amt, selectedCurrency);
    toast.success(`Added ${formatCurrency(amt, selectedCurrency)} to wallet`);
    setAddModal(false);
    setFundAmount('');
  };

  const handleRemove = () => {
    const amt = parseFloat(fundAmount);
    const balance = wallet.balances.find(b => b.currency === selectedCurrency);
    if (isNaN(amt) || amt <= 0) { toast.error('Enter a valid amount'); return; }
    if (!balance || amt > balance.amount) { toast.error('Insufficient balance'); return; }
    removeWalletFunds(amt, selectedCurrency);
    toast.success(`Removed ${formatCurrency(amt, selectedCurrency)} from wallet`);
    setRemoveModal(false);
    setFundAmount('');
  };

  const walletTxns = transactions.filter(t => t.status === 'success' || t.status === 'refunded').slice(0, 10);

  return (
    <div className="space-y-6">
      {/* Total Balance Card */}
      <div className="bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 rounded-2xl p-8 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/3 translate-x-1/3" />
        <div className="absolute bottom-0 left-16 w-32 h-32 bg-white/5 rounded-full translate-y-1/2" />
        <div className="relative">
          <div className="flex items-start justify-between mb-6">
            <div>
              <p className="text-violet-200 text-sm font-medium mb-2">Virtual Wallet Balance</p>
              <p className="text-4xl font-bold">${wallet.totalUSD.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
              <p className="text-violet-300 text-sm mt-1">Total USD equivalent</p>
            </div>
            <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center">
              <Wallet className="w-7 h-7 text-white" />
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setAddModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 rounded-xl text-sm font-medium transition-colors border border-white/20"
            >
              <Plus className="w-4 h-4" /> Add Funds
            </button>
            <button
              onClick={() => setRemoveModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 rounded-xl text-sm font-medium transition-colors border border-white/20"
            >
              <Minus className="w-4 h-4" /> Remove Funds
            </button>
          </div>
        </div>
      </div>

      {/* Currency Balances */}
      <div>
        <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Currency Balances</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {wallet.balances.map((b) => {
            const info = CURRENCIES[b.currency];
            const usdValue = b.amount / EXCHANGE_RATES[b.currency];
            const percentage = (usdValue / wallet.totalUSD) * 100;
            return (
              <Card key={b.currency} className="hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="text-2xl">{info.flag}</div>
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white text-sm">{b.currency}</p>
                      <p className="text-xs text-gray-400">{info.name}</p>
                    </div>
                  </div>
                  <Badge variant="neutral" size="sm">{percentage.toFixed(1)}%</Badge>
                </div>
                <p className="text-xl font-bold text-gray-900 dark:text-white">
                  {formatCurrency(b.amount, b.currency)}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  ≈ ${usdValue.toFixed(2)} USD
                </p>
                <div className="mt-3 h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-violet-500 to-purple-500 rounded-full"
                    style={{ width: `${Math.min(100, percentage)}%` }}
                  />
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Exchange Rates */}
      <Card>
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-violet-600 dark:text-violet-400" />
          <h3 className="font-semibold text-gray-900 dark:text-white">Mock Exchange Rates</h3>
          <Badge variant="info" size="sm">vs USD</Badge>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {Object.entries(EXCHANGE_RATES).filter(([c]) => c !== 'USD').map(([currency, rate]) => {
            const info = CURRENCIES[currency as Currency];
            return (
              <div key={currency} className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                <span className="text-lg">{info.flag}</span>
                <div>
                  <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">{currency}</p>
                  <p className="text-xs text-gray-400">1 USD = {rate.toFixed(2)}</p>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Transaction Ledger */}
      <Card>
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Transaction Ledger</h3>
        <div className="space-y-2">
          {walletTxns.map((txn) => {
            const isIncoming = txn.status === 'refunded';
            return (
              <div key={txn.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  isIncoming ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600' : 'bg-red-50 dark:bg-red-900/20 text-red-500'
                }`}>
                  {isIncoming ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{txn.description}</p>
                  <p className="text-xs text-gray-400">{txn.merchantName} · {formatRelativeTime(txn.createdAt)}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className={`text-sm font-semibold ${isIncoming ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-900 dark:text-white'}`}>
                    {isIncoming ? '+' : '-'}{formatCurrency(txn.amount, txn.currency)}
                  </p>
                  <p className="text-xs text-gray-400 capitalize">{txn.method}</p>
                </div>
              </div>
            );
          })}
          {walletTxns.length === 0 && (
            <div className="text-center py-8 text-gray-400 text-sm">
              <Wallet className="w-8 h-8 mx-auto mb-2 opacity-30" />
              No transactions yet
            </div>
          )}
        </div>
      </Card>

      {/* Add Funds Modal */}
      <Modal
        isOpen={addModal}
        onClose={() => setAddModal(false)}
        title="Add Funds"
        subtitle="Add test funds to your virtual wallet"
        size="sm"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setAddModal(false)}>Cancel</Button>
            <Button variant="success" size="sm" onClick={handleAdd}>Add Funds</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Currency</label>
            <select
              value={selectedCurrency}
              onChange={(e) => setSelectedCurrency(e.target.value as Currency)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
            >
              {Object.entries(CURRENCIES).map(([code, info]) => (
                <option key={code} value={code}>{info.flag} {code} – {info.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Amount</label>
            <input
              type="number"
              value={fundAmount}
              onChange={(e) => setFundAmount(e.target.value)}
              placeholder="1000.00"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            {['100', '500', '1000', '5000', '10000', '50000'].map((amt) => (
              <button
                key={amt}
                onClick={() => setFundAmount(amt)}
                className="py-2 px-3 text-xs font-medium bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-violet-50 dark:hover:bg-violet-900/20 hover:text-violet-600 dark:hover:text-violet-400 text-gray-600 dark:text-gray-400 transition-colors border border-gray-200 dark:border-gray-700"
              >
                {amt}
              </button>
            ))}
          </div>
        </div>
      </Modal>

      {/* Remove Funds Modal */}
      <Modal
        isOpen={removeModal}
        onClose={() => setRemoveModal(false)}
        title="Remove Funds"
        subtitle="Remove test funds from your virtual wallet"
        size="sm"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setRemoveModal(false)}>Cancel</Button>
            <Button variant="danger" size="sm" onClick={handleRemove}>Remove Funds</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Currency</label>
            <select
              value={selectedCurrency}
              onChange={(e) => setSelectedCurrency(e.target.value as Currency)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
            >
              {Object.entries(CURRENCIES).map(([code, info]) => (
                <option key={code} value={code}>{info.flag} {code} – {info.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Amount</label>
            <input
              type="number"
              value={fundAmount}
              onChange={(e) => setFundAmount(e.target.value)}
              placeholder="500.00"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
            />
            {selectedCurrency && (
              <p className="mt-1.5 text-xs text-gray-400">
                Available: {formatCurrency(wallet.balances.find(b => b.currency === selectedCurrency)?.amount || 0, selectedCurrency)}
              </p>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
};
