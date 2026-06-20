import React, { useState, useMemo } from 'react';
import { Search, Download, RefreshCw, Eye, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';
import { usePaymentStore } from '../../store/paymentStore';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Transaction, Currency, CURRENCIES } from '../../types';
import { formatCurrency, formatDate, formatRelativeTime } from '../../utils/helpers';
import toast from 'react-hot-toast';

const METHOD_ICONS: Record<string, string> = {
  card: '💳', wallet: '👝', bank: '🏦', upi: '📱'
};

const STATUS_VARIANT: Record<string, 'success' | 'danger' | 'warning' | 'neutral'> = {
  success: 'success',
  failed: 'danger',
  pending: 'warning',
  refunded: 'neutral',
};

const PAGE_SIZE = 10;

export const TransactionsPage: React.FC = () => {
  const { transactions, refundTransaction, isProcessing } = usePaymentStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');
  const [currencyFilter, setCurrencyFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [selectedTxn, setSelectedTxn] = useState<Transaction | null>(null);
  const [refundModal, setRefundModal] = useState<Transaction | null>(null);

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        t.transactionId.toLowerCase().includes(q) ||
        t.customerEmail.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.merchantName.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
      const matchesMethod = methodFilter === 'all' || t.method === methodFilter;
      const matchesCurrency = currencyFilter === 'all' || t.currency === currencyFilter;
      return matchesSearch && matchesStatus && matchesMethod && matchesCurrency;
    });
  }, [transactions, search, statusFilter, methodFilter, currencyFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleRefund = async (txn: Transaction) => {
    try {
      await refundTransaction(txn.id);
      toast.success(`Refund processed for ${formatCurrency(txn.amount, txn.currency)}`);
      setRefundModal(null);
      setSelectedTxn(null);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Refund failed');
    }
  };

  const handleExport = () => {
    const csv = [
      'Transaction ID,Amount,Currency,Method,Status,Customer,Date',
      ...filtered.map((t) =>
        `${t.transactionId},${t.amount},${t.currency},${t.method},${t.status},${t.customerEmail},${t.createdAt}`
      ),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'transactions.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Exported transactions CSV');
  };

  return (
    <div className="space-y-6">
      {/* Filters Bar */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700/50 p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search by ID, email, description..."
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>
          {/* Filters */}
          <div className="flex gap-2 flex-wrap">
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="text-sm border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2 bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              <option value="all">All Status</option>
              <option value="success">Success</option>
              <option value="failed">Failed</option>
              <option value="pending">Pending</option>
              <option value="refunded">Refunded</option>
            </select>
            <select
              value={methodFilter}
              onChange={(e) => { setMethodFilter(e.target.value); setPage(1); }}
              className="text-sm border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2 bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              <option value="all">All Methods</option>
              <option value="card">Card</option>
              <option value="wallet">Wallet</option>
              <option value="bank">Bank</option>
              <option value="upi">UPI</option>
            </select>
            <select
              value={currencyFilter}
              onChange={(e) => { setCurrencyFilter(e.target.value); setPage(1); }}
              className="text-sm border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2 bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              <option value="all">All Currencies</option>
              {Object.entries(CURRENCIES).map(([code, info]) => (
                <option key={code} value={code}>{info.flag} {code}</option>
              ))}
            </select>
            <Button variant="outline" size="sm" icon={<Download className="w-4 h-4" />} onClick={handleExport}>
              Export
            </Button>
          </div>
        </div>
        <p className="text-xs text-gray-400 mt-2">{filtered.length} transaction{filtered.length !== 1 ? 's' : ''} found</p>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                {['Transaction ID', 'Amount', 'Method', 'Status', 'Customer', 'Date', 'Actions'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {paginated.map((txn) => (
                <tr key={txn.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors group">
                  <td className="px-4 py-3">
                    <div>
                      <code className="text-xs font-mono text-violet-600 dark:text-violet-400">{txn.transactionId}</code>
                      {txn.cardLast4 && (
                        <p className="text-xs text-gray-400 mt-0.5">•••• {txn.cardLast4}</p>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white text-sm">
                        {formatCurrency(txn.amount, txn.currency)}
                      </p>
                      <p className="text-xs text-gray-400">${txn.amountUSD.toFixed(2)} USD</p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm flex items-center gap-1.5">
                      <span>{METHOD_ICONS[txn.method]}</span>
                      <span className="capitalize text-gray-700 dark:text-gray-300">{txn.method}</span>
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={STATUS_VARIANT[txn.status]} dot>
                      {txn.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-sm text-gray-700 dark:text-gray-300 truncate max-w-[150px]">{txn.customerEmail}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">{formatRelativeTime(txn.createdAt)}</p>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setSelectedTxn(txn)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                        title="View details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {txn.status === 'success' && (
                        <button
                          onClick={() => setRefundModal(txn)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors"
                          title="Refund"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {paginated.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-gray-400">
                    <RefreshCw className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    <p className="text-sm">No transactions match your filters</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 dark:border-gray-800">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Showing {Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const p = i + 1;
              return (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                    page === p
                      ? 'bg-violet-600 text-white'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                >
                  {p}
                </button>
              );
            })}
            <button
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Transaction Detail Modal */}
      <Modal
        isOpen={!!selectedTxn}
        onClose={() => setSelectedTxn(null)}
        title="Transaction Details"
        subtitle={selectedTxn?.transactionId}
        size="md"
      >
        {selectedTxn && (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Amount</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {formatCurrency(selectedTxn.amount, selectedTxn.currency)}
                </p>
                <p className="text-sm text-gray-400">${selectedTxn.amountUSD.toFixed(2)} USD</p>
              </div>
              <Badge variant={STATUS_VARIANT[selectedTxn.status]} size="md" dot>
                {selectedTxn.status}
              </Badge>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                ['Transaction ID', selectedTxn.transactionId],
                ['Method', `${METHOD_ICONS[selectedTxn.method]} ${selectedTxn.method}`],
                ['Currency', `${CURRENCIES[selectedTxn.currency as Currency]?.flag} ${selectedTxn.currency}`],
                ['Customer', selectedTxn.customerEmail],
                ['Merchant', selectedTxn.merchantName],
                ['Description', selectedTxn.description],
                ['Created', formatDate(selectedTxn.createdAt)],
                selectedTxn.cardLast4 ? ['Card', `•••• ${selectedTxn.cardLast4}`] : ['Method', selectedTxn.method],
              ].map(([label, value]) => (
                <div key={label} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
                  <p className="text-xs text-gray-400 mb-0.5">{label}</p>
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{value}</p>
                </div>
              ))}
            </div>
            {selectedTxn.status === 'refunded' && (
              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Refund Details</p>
                <p className="text-sm text-gray-500 mt-1">
                  {formatCurrency(selectedTxn.refundAmount || selectedTxn.amount, selectedTxn.currency)} refunded on{' '}
                  {selectedTxn.refundedAt ? formatDate(selectedTxn.refundedAt) : 'N/A'}
                </p>
              </div>
            )}
            {selectedTxn.status === 'success' && (
              <Button
                variant="danger"
                size="sm"
                icon={<RotateCcw className="w-4 h-4" />}
                onClick={() => { setRefundModal(selectedTxn); setSelectedTxn(null); }}
                className="w-full"
              >
                Process Refund
              </Button>
            )}
          </div>
        )}
      </Modal>

      {/* Refund Confirm Modal */}
      <Modal
        isOpen={!!refundModal}
        onClose={() => setRefundModal(null)}
        title="Confirm Refund"
        size="sm"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setRefundModal(null)}>Cancel</Button>
            <Button
              variant="danger"
              size="sm"
              loading={isProcessing}
              onClick={() => refundModal && handleRefund(refundModal)}
            >
              Confirm Refund
            </Button>
          </>
        }
      >
        {refundModal && (
          <div className="text-center py-2">
            <div className="w-16 h-16 bg-orange-50 dark:bg-orange-900/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <RotateCcw className="w-8 h-8 text-orange-500" />
            </div>
            <p className="text-gray-700 dark:text-gray-300">
              You're about to refund{' '}
              <strong>{formatCurrency(refundModal.amount, refundModal.currency)}</strong> to{' '}
              <strong>{refundModal.customerEmail}</strong>.
            </p>
            <p className="text-sm text-gray-400 mt-2">This action cannot be undone.</p>
          </div>
        )}
      </Modal>
    </div>
  );
};
