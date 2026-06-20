import React, { useState } from 'react';
import {
  Copy, Check, Star, Package,
  ChevronRight, Eye, Terminal
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { useApiKeyStore } from '../../store/apiKeyStore';
import { copyToClipboard } from '../../utils/helpers';
import toast from 'react-hot-toast';

interface Template {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  stack: string[];
  stars: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  features: string[];
  previewCode: string;
  installCmd: string;
  files: { name: string; content: string }[];
}

const TEMPLATES: Template[] = [
  {
    id: 'college-fee',
    name: 'College Fee Portal',
    description: 'Complete student fee payment system with receipts, admin dashboard, and semester-wise fee tracking.',
    icon: '🎓',
    category: 'Education',
    stack: ['React', 'Node.js', 'MongoDB', 'PayMock'],
    stars: 4.9,
    difficulty: 'Intermediate',
    features: ['Student login portal', 'Fee structure management', 'Payment receipts', 'Admin dashboard', 'Semester tracking', 'Email confirmations'],
    installCmd: 'npx create-paymock-app college-fee-portal --template college',
    previewCode: `// CollegeFeePortal — Main integration point
import { PayMockProvider, usePayment } from '@paymock/react';

export function FeePaymentButton({ student, feeType }) {
  const { pay, isProcessing } = usePayment();

  const handlePay = async () => {
    const result = await pay({
      amount:   FEE_STRUCTURE[feeType],
      currency: 'INR',
      method:   'card',
      metadata: { studentId: student.id, rollNo: student.rollNo, feeType },
    });
    if (result.success) {
      showReceipt(result.transactionId);
    }
  };

  return (
    <button onClick={handlePay} disabled={isProcessing}>
      {isProcessing ? 'Processing...' : \`Pay ₹\${FEE_STRUCTURE[feeType]}\`}
    </button>
  );
}`,
    files: [
      { name: 'package.json', content: '{\n  "name": "college-fee-portal",\n  "dependencies": {\n    "react": "^18",\n    "express": "^4",\n    "mongoose": "^7",\n    "axios": "^1"\n  }\n}' },
      { name: '.env.example', content: 'PAYMOCK_SECRET_KEY=sk_test_xxx\nPAYMOCK_PUBLISHABLE_KEY=pk_test_xxx\nMONGODB_URI=mongodb://localhost/college_fees\nJWT_SECRET=your_jwt_secret' },
      { name: 'server/index.js', content: `const express = require('express');\nconst PayMock = require('@paymock/node');\nconst app = express();\nconst pm = new PayMock(process.env.PAYMOCK_SECRET_KEY);\n\napp.post('/pay', async (req, res) => {\n  const payment = await pm.payments.create(req.body);\n  res.json(payment);\n});\n\napp.listen(3001);` },
    ],
  },
  {
    id: 'ecommerce',
    name: 'E-Commerce Store',
    description: 'Full-stack online store with cart, checkout, order management, and payment integration.',
    icon: '🛒',
    category: 'E-Commerce',
    stack: ['React', 'Express', 'PostgreSQL', 'PayMock'],
    stars: 4.8,
    difficulty: 'Intermediate',
    features: ['Product catalog', 'Shopping cart', 'Multi-currency checkout', 'Order tracking', 'Admin panel', 'Refund management'],
    installCmd: 'npx create-paymock-app my-store --template ecommerce',
    previewCode: `// CartCheckout.jsx — Handles full checkout flow
export default function CartCheckout({ cartItems }) {
  const [step, setStep] = useState('cart'); // cart → payment → success

  const processPayment = async (paymentDetails) => {
    const total = cartItems.reduce((s, i) => s + i.price * i.qty, 0);

    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items:    cartItems,
        amount:   total,
        currency: 'USD',
        ...paymentDetails,
      }),
    });

    const { transactionId, orderId } = await res.json();
    setStep('success');
    showOrderConfirmation(orderId, transactionId);
  };

  return <CheckoutFlow step={step} onPay={processPayment} />;
}`,
    files: [
      { name: 'README.md', content: '# E-Commerce with PayMock\n\n## Setup\n1. Clone this repo\n2. Copy .env.example to .env\n3. Add your PayMock keys\n4. Run: npm install && npm start' },
      { name: '.env.example', content: 'PAYMOCK_SECRET_KEY=sk_test_xxx\nPAYMOCK_PUBLISHABLE_KEY=pk_test_xxx\nPORT=3001\nDB_URL=postgresql://localhost/shop' },
    ],
  },
  {
    id: 'saas-billing',
    name: 'SaaS Billing System',
    description: 'Subscription billing with plan management, usage tracking, and invoice generation.',
    icon: '💼',
    category: 'Business',
    stack: ['Next.js', 'Node.js', 'MongoDB', 'PayMock'],
    stars: 4.7,
    difficulty: 'Advanced',
    features: ['Plan management', 'Monthly/annual billing', 'Usage metering', 'Invoice PDF generation', 'Dunning management', 'Revenue analytics'],
    installCmd: 'npx create-paymock-app my-saas --template saas-billing',
    previewCode: `// SubscriptionManager.js — Backend billing logic
class SubscriptionManager {
  constructor(paymock) {
    this.pm = paymock;
  }

  async subscribe(userId, plan, billingCycle) {
    const prices = {
      starter: { monthly: 999,  annual: 9999  },
      pro:     { monthly: 2999, annual: 28999 },
      team:    { monthly: 7999, annual: 79999 },
    };

    const amount = prices[plan][billingCycle];

    const payment = await this.pm.payments.create({
      amount, currency: 'INR',
      method: 'card',
      description: \`\${plan} plan — \${billingCycle}\`,
      metadata: { userId, plan, billingCycle },
    });

    if (payment.status === 'success') {
      await this.activateSubscription(userId, plan, billingCycle);
    }

    return payment;
  }

  async activateSubscription(userId, plan, billingCycle) {
    await db.subscriptions.upsert({
      userId, plan, billingCycle,
      startDate:   new Date(),
      nextBillDate: this.getNextBillDate(billingCycle),
      status:      'active',
    });
  }
}`,
    files: [],
  },
  {
    id: 'donation-portal',
    name: 'Donation / Crowdfunding',
    description: 'Accept donations and crowdfunding contributions with goal tracking and donor management.',
    icon: '❤️',
    category: 'Non-Profit',
    stack: ['React', 'Node.js', 'MySQL', 'PayMock'],
    stars: 4.6,
    difficulty: 'Beginner',
    features: ['Campaign pages', 'Goal tracking', 'Donor leaderboard', 'Custom amounts', 'Recurring donations', 'Thank-you emails'],
    installCmd: 'npx create-paymock-app my-campaign --template donation',
    previewCode: `// DonationWidget.jsx — Simple donation form
export function DonationWidget({ campaignId, goalAmount }) {
  const [amount, setAmount] = useState(500);
  const [loading, setLoading] = useState(false);
  const presets = [100, 500, 1000, 5000];

  const donate = async () => {
    setLoading(true);
    const res = await fetch('/api/donate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        campaignId, amount, currency: 'INR',
        donorEmail: 'donor@example.com',
        cardNumber: '4242424242424242',
        cardExpiry: '12/28', cardCvc: '123',
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (data.success) alert('Thank you! ❤️ TXN: ' + data.transactionId);
  };

  return (
    <div className="donation-widget">
      <div className="presets">
        {presets.map(p => (
          <button key={p} onClick={() => setAmount(p)}
            className={amount === p ? 'active' : ''}>
            ₹{p}
          </button>
        ))}
      </div>
      <input type="number" value={amount} onChange={e => setAmount(+e.target.value)} />
      <button onClick={donate} disabled={loading}>
        {loading ? '...' : \`Donate ₹\${amount}\`}
      </button>
    </div>
  );
}`,
    files: [],
  },
  {
    id: 'event-booking',
    name: 'Event Ticket Booking',
    description: 'Online event ticket booking with seat selection, QR tickets, and payment confirmation.',
    icon: '🎫',
    category: 'Events',
    stack: ['React', 'Express', 'MongoDB', 'PayMock'],
    stars: 4.5,
    difficulty: 'Intermediate',
    features: ['Event listing', 'Seat selection', 'QR ticket generation', 'Multi-ticket purchase', 'Cancellation & refund', 'Attendee management'],
    installCmd: 'npx create-paymock-app my-events --template event-booking',
    previewCode: `// BookingCheckout.jsx — Event booking payment
async function bookTickets(event, seats, paymentInfo) {
  const amount = event.ticketPrice * seats.length;

  const response = await fetch('/api/book', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      eventId:    event.id,
      seats,
      amount,
      currency:   'INR',
      method:     'card',
      ...paymentInfo,
      metadata: {
        eventName:  event.name,
        seatNumbers: seats.join(','),
        ticketCount: seats.length,
      },
    }),
  });

  const booking = await response.json();

  if (booking.success) {
    // Generate QR ticket
    const qrCode = await generateTicketQR({
      bookingId:     booking.bookingId,
      transactionId: booking.transactionId,
      event:         event.name,
      seats,
    });

    sendTicketEmail(paymentInfo.email, qrCode);
    return { success: true, ticketUrl: booking.ticketUrl };
  }
}`,
    files: [],
  },
  {
    id: 'hostel-management',
    name: 'Hostel Fee Management',
    description: 'Student hostel fee collection with room allocation, maintenance fee, and mess bill.',
    icon: '🏠',
    category: 'Education',
    stack: ['React', 'Django', 'PostgreSQL', 'PayMock'],
    stars: 4.4,
    difficulty: 'Beginner',
    features: ['Room allocation', 'Monthly rent payment', 'Mess bill integration', 'Maintenance charges', 'Payment history', 'Warden dashboard'],
    installCmd: 'npx create-paymock-app my-hostel --template hostel',
    previewCode: `# Django views.py — Hostel fee payment
from django.http import JsonResponse
import requests

PAYMOCK_SECRET = 'sk_test_YOUR_KEY'

def pay_hostel_fee(request):
    """Student hostel monthly fee payment"""
    data = request.POST
    student = Student.objects.get(id=data['student_id'])

    # Calculate total bill
    room_rent  = student.room.rent
    mess_bill  = MessBill.objects.get(student=student, month=data['month']).amount
    maintenance = 500  # Fixed monthly maintenance

    total = room_rent + mess_bill + maintenance

    # Process via PayMock
    response = requests.post(
        'https://api.paymock.dev/payment/create',
        headers={'Authorization': f'Bearer {PAYMOCK_SECRET}'},
        json={
            'amount':   total,
            'currency': 'INR',
            'method':   'card',
            'description': f'Hostel Fee — {data["month"]}',
            'customerEmail': student.email,
            'cardNumber': data['card_number'],
            'cardExpiry': data['card_expiry'],
            'cardCvc':    data['card_cvc'],
            'metadata': {
                'studentId': str(student.id),
                'roomNo':    student.room.number,
                'month':     data['month'],
            },
        }
    )

    payment = response.json()

    if payment['status'] == 'success':
        HostelPayment.objects.create(
            student=student,
            amount=total, month=data['month'],
            transaction_id=payment['transactionId']
        )
        return JsonResponse({'success': True, 'txn': payment['transactionId']})

    return JsonResponse({'success': False}, status=402)`,
    files: [],
  },
];

const DIFF_COLORS: Record<string, 'success' | 'warning' | 'danger'> = {
  Beginner: 'success', Intermediate: 'warning', Advanced: 'danger',
};



export const ProjectTemplatesPage: React.FC = () => {
  const { keys } = useApiKeyStore();
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [activeFile, setActiveFile] = useState(0);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const activeKey = keys.find(k => k.isActive);

  const categories = ['All', ...Array.from(new Set(TEMPLATES.map(t => t.category)))];
  const filtered = categoryFilter === 'All' ? TEMPLATES : TEMPLATES.filter(t => t.category === categoryFilter);

  const handleCopy = async (text: string, id: string) => {
    await copyToClipboard(text);
    setCopiedId(id); toast.success('Copied!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getInstallCmd = (t: Template) =>
    activeKey
      ? `${t.installCmd}\ncd ${t.id}\necho "PAYMOCK_SECRET_KEY=${activeKey.secretKey}" >> .env\necho "PAYMOCK_PUBLISHABLE_KEY=${activeKey.publishableKey}" >> .env\nnpm install && npm start`
      : `${t.installCmd}\ncd ${t.id}\n# Add your PayMock keys to .env\nnpm install && npm start`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-br from-gray-900 to-gray-800 dark:from-gray-950 dark:to-gray-900 rounded-2xl p-7 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-violet-600/10 rounded-full -translate-y-1/3 translate-x-1/3 blur-2xl" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <Package className="w-5 h-5 text-violet-400" />
            <span className="text-violet-400 font-semibold text-sm uppercase tracking-wider">Ready-to-Use</span>
          </div>
          <h1 className="text-2xl font-black mb-2">Project Templates</h1>
          <p className="text-gray-400 max-w-xl">
            Starter templates for popular college project types. Get a working payment integration in under 10 minutes.
          </p>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              categoryFilter === cat
                ? 'bg-violet-600 text-white shadow-sm'
                : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-violet-300 dark:hover:border-violet-700'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map(template => (
          <Card key={template.id} className="hover:shadow-lg hover:-translate-y-0.5 transition-all group" padding="none">
            {/* Card Header */}
            <div className="p-5 border-b border-gray-100 dark:border-gray-800">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{template.icon}</span>
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-white text-sm leading-tight">{template.name}</h3>
                    <div className="flex items-center gap-1.5 mt-1">
                      <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                      <span className="text-xs text-gray-500">{template.stars}</span>
                    </div>
                  </div>
                </div>
                <Badge variant={DIFF_COLORS[template.difficulty]} size="sm">{template.difficulty}</Badge>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed mb-3">{template.description}</p>
              <div className="flex flex-wrap gap-1.5">
                {template.stack.map(s => (
                  <span key={s} className="text-xs px-2 py-0.5 bg-violet-50 dark:bg-violet-900/20 text-violet-600 dark:text-violet-400 rounded-lg font-medium">{s}</span>
                ))}
              </div>
            </div>

            {/* Features */}
            <div className="p-4">
              <div className="grid grid-cols-2 gap-1">
                {template.features.slice(0, 4).map(f => (
                  <div key={f} className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                    <div className="w-1.5 h-1.5 rounded-full bg-violet-400 flex-shrink-0" />
                    {f}
                  </div>
                ))}
                {template.features.length > 4 && (
                  <span className="text-xs text-gray-400">+{template.features.length - 4} more</span>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="px-4 pb-4 flex gap-2">
              <button
                onClick={() => { setSelectedTemplate(template); setActiveFile(0); }}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 rounded-xl text-xs font-semibold hover:border-violet-300 hover:text-violet-600 dark:hover:border-violet-700 dark:hover:text-violet-400 transition-colors"
              >
                <Eye className="w-3.5 h-3.5" /> Preview
              </button>
              <button
                onClick={() => handleCopy(getInstallCmd(template), template.id)}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-semibold transition-colors"
              >
                {copiedId === template.id ? <><Check className="w-3.5 h-3.5" />Copied!</> : <><Terminal className="w-3.5 h-3.5" />Use Template</>}
              </button>
            </div>
          </Card>
        ))}
      </div>

      {/* Template Preview Modal */}
      {selectedTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedTemplate(null)} />
          <div className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 w-full max-w-4xl max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex-shrink-0">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{selectedTemplate.icon}</span>
                <div>
                  <h2 className="font-bold text-gray-900 dark:text-white">{selectedTemplate.name}</h2>
                  <div className="flex gap-1.5 mt-0.5">
                    {selectedTemplate.stack.map(s => (
                      <span key={s} className="text-xs text-violet-600 dark:text-violet-400">{s}</span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleCopy(getInstallCmd(selectedTemplate), 'modal')}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-xs font-semibold transition-colors"
                >
                  {copiedId === 'modal' ? <><Check className="w-3 h-3" />Copied!</> : <><Copy className="w-3 h-3" />Copy Install CMD</>}
                </button>
                <button onClick={() => setSelectedTemplate(null)} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-lg">×</button>
              </div>
            </div>

            <div className="flex flex-1 overflow-hidden">
              {/* Left: Info */}
              <div className="w-64 flex-shrink-0 border-r border-gray-100 dark:border-gray-800 p-5 overflow-y-auto">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Features</p>
                <ul className="space-y-1.5 mb-5">
                  {selectedTemplate.features.map(f => (
                    <li key={f} className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                      <div className="w-1.5 h-1.5 rounded-full bg-violet-500 flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>

                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Install</p>
                <div className="bg-gray-900 rounded-xl p-3 overflow-x-auto mb-5">
                  <pre className="text-xs font-mono text-gray-300 whitespace-pre-wrap">{getInstallCmd(selectedTemplate)}</pre>
                </div>

                {selectedTemplate.files.length > 0 && (
                  <>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Files</p>
                    <div className="space-y-1">
                      {selectedTemplate.files.map((file, i) => (
                        <button
                          key={file.name}
                          onClick={() => setActiveFile(i)}
                          className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-mono transition-colors ${activeFile === i ? 'bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400' : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800'}`}
                        >
                          📄 {file.name}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Right: Code */}
              <div className="flex-1 overflow-hidden flex flex-col">
                <div className="flex items-center justify-between px-4 py-2.5 bg-gray-800 flex-shrink-0">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-500/70" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
                    <div className="w-3 h-3 rounded-full bg-green-500/70" />
                  </div>
                  <span className="text-xs text-gray-400">
                    {selectedTemplate.files[activeFile]?.name || 'preview.jsx'}
                  </span>
                  <button
                    onClick={() => handleCopy(selectedTemplate.files[activeFile]?.content || selectedTemplate.previewCode, 'filecode')}
                    className="text-xs text-gray-400 hover:text-white flex items-center gap-1.5 transition-colors"
                  >
                    {copiedId === 'filecode' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    Copy
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto bg-gray-900">
                  <pre className="p-5 text-sm font-mono text-gray-300 leading-relaxed">
                    {selectedTemplate.files[activeFile]?.content || selectedTemplate.previewCode}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bottom CTA */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-violet-50 dark:bg-violet-900/20 rounded-xl flex items-center justify-center">
              <Package className="w-5 h-5 text-violet-600 dark:text-violet-400" />
            </div>
            <div>
              <p className="font-semibold text-gray-900 dark:text-white">Want custom templates?</p>
              <p className="text-sm text-gray-400">Check the Integration Guide for step-by-step code</p>
            </div>
          </div>
          <a href="/integration" className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm font-semibold transition-colors">
            Integration Guide <ChevronRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
};
