import React, { useState, useMemo } from 'react';
import {
  ShoppingCart, Search, Package, Truck, CheckCircle2,
  XCircle, Clock, RotateCcw, Eye,
  DollarSign, AlertCircle, Edit3, Hash
} from 'lucide-react';
import { usePaymentStore } from '../../store/paymentStore';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Card } from '../../components/ui/Card';
import { formatCurrency, formatDate, formatRelativeTime, generateId } from '../../utils/helpers';
import { Transaction, Currency } from '../../types';
import toast from 'react-hot-toast';

type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';

interface Order {
  id: string;
  orderId: string;
  customerName: string;
  customerEmail: string;
  items: { name: string; qty: number; price: number }[];
  total: number;
  currency: Currency;
  status: OrderStatus;
  paymentStatus: string;
  transactionId?: string;
  createdAt: string;
  updatedAt: string;
  shippingAddress?: string;
  notes?: string;
}

const ORDER_STATUS_CONFIG: Record<OrderStatus, { label: string; variant: 'success' | 'danger' | 'warning' | 'info' | 'neutral' | 'purple'; icon: React.FC<{ className?: string }> }> = {
  pending:    { label: 'Pending',    variant: 'warning', icon: Clock },
  processing: { label: 'Processing', variant: 'info',    icon: Package },
  shipped:    { label: 'Shipped',    variant: 'purple',  icon: Truck },
  delivered:  { label: 'Delivered',  variant: 'success', icon: CheckCircle2 },
  cancelled:  { label: 'Cancelled',  variant: 'danger',  icon: XCircle },
  refunded:   { label: 'Refunded',   variant: 'neutral', icon: RotateCcw },
};

const generateOrders = (transactions: Transaction[]): Order[] => {
  const products = [
    { name: 'Web Dev Course', price: 2999 },
    { name: 'UI Kit Pro', price: 1499 },
    { name: 'API Credits Bundle', price: 999 },
    { name: 'Domain + Hosting', price: 3499 },
    { name: 'Premium Template', price: 799 },
    { name: 'SSL Certificate', price: 499 },
    { name: 'Database Plan', price: 1999 },
    { name: 'Analytics Pro', price: 1299 },
  ];
  const statuses: OrderStatus[] = ['pending', 'processing', 'shipped', 'delivered', 'delivered', 'cancelled'];
  const names = ['Rahul Sharma', 'Priya Patel', 'Amit Kumar', 'Sneha Gupta', 'Vikram Singh', 'Anita Bose'];
  const addresses = [
    '123 MG Road, Bangalore, Karnataka 560001',
    '45 Park Street, Kolkata, WB 700016',
    '78 Connaught Place, Delhi, 110001',
    '12 Marine Drive, Mumbai, MH 400002',
  ];

  return transactions.slice(0, 25).map((txn, i) => {
    const numItems = Math.floor(1 + Math.random() * 3);
    const items = Array.from({ length: numItems }, () => {
      const p = products[Math.floor(Math.random() * products.length)];
      const qty = Math.floor(1 + Math.random() * 2);
      return { name: p.name, qty, price: p.price };
    });
    const total = items.reduce((s, it) => s + it.price * it.qty, 0);
    const orderStatus = txn.status === 'refunded' ? 'refunded'
      : txn.status === 'failed' ? 'cancelled'
      : statuses[i % statuses.length];

    return {
      id: generateId('ord'),
      orderId: `ORD-${String(1000 + i).padStart(4, '0')}`,
      customerName: names[i % names.length],
      customerEmail: txn.customerEmail,
      items,
      total,
      currency: txn.currency,
      status: orderStatus,
      paymentStatus: txn.status,
      transactionId: txn.transactionId,
      createdAt: txn.createdAt,
      updatedAt: txn.updatedAt,
      shippingAddress: addresses[i % addresses.length],
      notes: i % 5 === 0 ? 'Urgent delivery requested' : undefined,
    };
  });
};

export const OrdersPage: React.FC = () => {
  const { transactions, refundTransaction, isProcessing } = usePaymentStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orders, setOrders] = useState<Order[]>(() => generateOrders(transactions));

  const filtered = useMemo(() => orders.filter(o => {
    const q = search.toLowerCase();
    const matchSearch = !q || o.orderId.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q) || o.customerEmail.toLowerCase().includes(q);
    const matchStatus = statusFilter === 'all' || o.status === statusFilter;
    return matchSearch && matchStatus;
  }), [orders, search, statusFilter]);

  const stats = useMemo(() => ({
    total: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    delivered: orders.filter(o => o.status === 'delivered').length,
    revenue: orders.filter(o => o.paymentStatus === 'success').reduce((s, o) => s + o.total, 0),
  }), [orders]);

  const handleStatusUpdate = (orderId: string, status: OrderStatus) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status, updatedAt: new Date().toISOString() } : o));
    setSelectedOrder(prev => prev ? { ...prev, status } : null);
    toast.success(`Order status updated to ${ORDER_STATUS_CONFIG[status].label}`);
  };

  const handleRefund = async (order: Order) => {
    if (!order.transactionId) return;
    try {
      await refundTransaction(order.transactionId);
      setOrders(prev => prev.map(o => o.id === order.id ? { ...o, status: 'refunded', paymentStatus: 'refunded' } : o));
      setSelectedOrder(prev => prev ? { ...prev, status: 'refunded' } : null);
      toast.success('Order refunded successfully');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Refund failed');
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Orders', value: stats.total, icon: ShoppingCart, color: 'violet' },
          { label: 'Pending', value: stats.pending, icon: Clock, color: 'amber' },
          { label: 'Delivered', value: stats.delivered, icon: CheckCircle2, color: 'emerald' },
          { label: 'Revenue', value: `$${stats.revenue.toLocaleString()}`, icon: DollarSign, color: 'blue' },
        ].map(s => (
          <Card key={s.label} padding="sm">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-${s.color}-50 dark:bg-${s.color}-900/20 text-${s.color}-600 dark:text-${s.color}-400`}>
                <s.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{s.value}</p>
                <p className="text-xs text-gray-400">{s.label}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by order ID, name, email..."
            className="w-full pl-9 pr-4 py-2 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="text-sm border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2 bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 focus:outline-none"
        >
          <option value="all">All Status</option>
          {Object.entries(ORDER_STATUS_CONFIG).map(([k, v]) => (
            <option key={k} value={k}>{v.label}</option>
          ))}
        </select>
        <span className="text-xs text-gray-400 ml-auto">{filtered.length} orders</span>
      </div>

      {/* Orders Table */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-800/60 border-b border-gray-100 dark:border-gray-800">
                {['Order ID', 'Customer', 'Items', 'Total', 'Payment', 'Status', 'Date', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {filtered.map(order => {
                const cfg = ORDER_STATUS_CONFIG[order.status];
                return (
                  <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <Hash className="w-3.5 h-3.5 text-gray-400" />
                        <code className="text-xs font-mono font-bold text-violet-600 dark:text-violet-400">{order.orderId}</code>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{order.customerName}</p>
                      <p className="text-xs text-gray-400 truncate max-w-[140px]">{order.customerEmail}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-gray-700 dark:text-gray-300">{order.items.length} item{order.items.length !== 1 ? 's' : ''}</p>
                      <p className="text-xs text-gray-400 truncate max-w-[120px]">{order.items.map(i => i.name).join(', ')}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-bold text-gray-900 dark:text-white">{formatCurrency(order.total, order.currency)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={order.paymentStatus === 'success' ? 'success' : order.paymentStatus === 'failed' ? 'danger' : 'neutral'} size="sm" dot>
                        {order.paymentStatus}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={cfg.variant} size="sm" dot>{cfg.label}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs text-gray-400 whitespace-nowrap">{formatRelativeTime(order.createdAt)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5">
                        <button onClick={() => setSelectedOrder(order)} className="p-1.5 rounded-lg text-gray-400 hover:text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-900/20 transition-colors" title="View">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button onClick={() => setSelectedOrder(order)} className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors" title="Update Status">
                          <Edit3 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="py-16 text-center text-gray-400">
                  <ShoppingCart className="w-10 h-10 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">No orders found</p>
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Modal */}
      <Modal
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        title={`Order ${selectedOrder?.orderId}`}
        subtitle={selectedOrder ? `Placed ${formatDate(selectedOrder.createdAt)}` : ''}
        size="lg"
      >
        {selectedOrder && (
          <div className="space-y-5">
            {/* Status + Actions */}
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant={ORDER_STATUS_CONFIG[selectedOrder.status].variant} size="md" dot>
                {ORDER_STATUS_CONFIG[selectedOrder.status].label}
              </Badge>
              <span className="text-gray-300 dark:text-gray-600">|</span>
              <Badge variant={selectedOrder.paymentStatus === 'success' ? 'success' : 'danger'} size="md">
                Payment {selectedOrder.paymentStatus}
              </Badge>
              <div className="ml-auto flex gap-2">
                {selectedOrder.paymentStatus === 'success' && selectedOrder.status !== 'refunded' && (
                  <Button variant="danger" size="xs" loading={isProcessing} icon={<RotateCcw className="w-3.5 h-3.5" />}
                    onClick={() => handleRefund(selectedOrder)}>Refund</Button>
                )}
              </div>
            </div>

            {/* Customer */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Customer</p>
                <p className="font-bold text-gray-900 dark:text-white">{selectedOrder.customerName}</p>
                <p className="text-sm text-gray-500">{selectedOrder.customerEmail}</p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Shipping Address</p>
                <p className="text-sm text-gray-700 dark:text-gray-300">{selectedOrder.shippingAddress || 'Not provided'}</p>
              </div>
            </div>

            {/* Items */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Order Items</p>
              </div>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="px-4 py-2.5 text-left text-xs text-gray-400">Item</th>
                    <th className="px-4 py-2.5 text-center text-xs text-gray-400">Qty</th>
                    <th className="px-4 py-2.5 text-right text-xs text-gray-400">Price</th>
                    <th className="px-4 py-2.5 text-right text-xs text-gray-400">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedOrder.items.map((item, i) => (
                    <tr key={i} className="border-b border-gray-100 dark:border-gray-700 last:border-0">
                      <td className="px-4 py-2.5 text-gray-700 dark:text-gray-300">{item.name}</td>
                      <td className="px-4 py-2.5 text-center text-gray-500">{item.qty}</td>
                      <td className="px-4 py-2.5 text-right text-gray-500">{formatCurrency(item.price, selectedOrder.currency)}</td>
                      <td className="px-4 py-2.5 text-right font-semibold text-gray-900 dark:text-white">{formatCurrency(item.price * item.qty, selectedOrder.currency)}</td>
                    </tr>
                  ))}
                  <tr className="bg-gray-100 dark:bg-gray-700">
                    <td colSpan={3} className="px-4 py-3 text-right font-bold text-gray-700 dark:text-gray-200">Total</td>
                    <td className="px-4 py-3 text-right font-black text-gray-900 dark:text-white">{formatCurrency(selectedOrder.total, selectedOrder.currency)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Transaction Info */}
            {selectedOrder.transactionId && (
              <div className="bg-violet-50 dark:bg-violet-900/10 border border-violet-200 dark:border-violet-800 rounded-xl p-4">
                <p className="text-xs font-semibold text-violet-500 uppercase tracking-wider mb-1.5">Transaction ID</p>
                <code className="text-sm font-mono text-violet-700 dark:text-violet-300">{selectedOrder.transactionId}</code>
              </div>
            )}

            {/* Update Status */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
              <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Update Order Status</p>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(ORDER_STATUS_CONFIG) as OrderStatus[]).map(status => {
                  const cfg = ORDER_STATUS_CONFIG[status];
                  return (
                    <button
                      key={status}
                      disabled={selectedOrder.status === status}
                      onClick={() => handleStatusUpdate(selectedOrder.id, status)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors border ${
                        selectedOrder.status === status
                          ? 'bg-violet-600 text-white border-violet-600 cursor-default'
                          : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-violet-400 hover:text-violet-600'
                      }`}
                    >
                      {cfg.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedOrder.notes && (
              <div className="flex items-start gap-2 p-3 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-xl">
                <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-amber-700 dark:text-amber-400">{selectedOrder.notes}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
