import React, { useState } from 'react';
import {
  HelpCircle, BookOpen, MessageCircle, Mail, ExternalLink,
  ChevronDown, ChevronUp, Zap, Code, Webhook, CreditCard
} from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import toast from 'react-hot-toast';

const faqs = [
  {
    q: 'How do I integrate PayMock into my project?',
    a: 'Start by getting your API keys from the API Keys page. Then use our REST API to create payments. Check the API Documentation page for complete examples in JavaScript, Python, PHP, and more.',
  },
  {
    q: 'What test card numbers should I use?',
    a: 'Use 4242 4242 4242 4242 for a successful payment, and 4000 0000 0000 0002 for a declined payment. Use any future expiry date (e.g., 12/28) and any 3-digit CVC.',
  },
  {
    q: 'How does webhook verification work?',
    a: 'Each webhook request includes a Paymock-Signature header containing an HMAC-SHA256 signature of the payload using your webhook secret. Always verify this signature before processing events.',
  },
  {
    q: 'Can I test with multiple currencies?',
    a: 'Yes! PayMock supports USD, EUR, GBP, INR, JPY, AUD, and CAD. Simply specify the currency in your payment request. Mock exchange rates are applied automatically.',
  },
  {
    q: 'How do I process a refund?',
    a: 'Go to the Transactions page, find the transaction you want to refund, and click the refund button. You can also use the POST /api/payment/refund endpoint in your code.',
  },
  {
    q: 'What is the difference between test and live mode?',
    a: 'Test mode simulates all payment flows without any real money movement. Live mode would process real payments (in a production system). In PayMock, both modes are simulated.',
  },
  {
    q: 'How do I set up webhook retries?',
    a: 'PayMock automatically retries failed webhook deliveries up to 3 times with exponential backoff. You can see retry attempts in the webhook logs section.',
  },
  {
    q: 'What is the API rate limit?',
    a: 'Free tier: 1,000 requests per hour. Pro tier: 50,000 requests per hour. Enterprise: Unlimited. Rate limit headers are included in every response.',
  },
];

const resources = [
  { icon: BookOpen, title: 'API Documentation', desc: 'Complete reference for all endpoints', link: '/docs', color: 'bg-violet-50 dark:bg-violet-900/20 text-violet-600 dark:text-violet-400' },
  { icon: Code, title: 'Code Examples', desc: 'Sample code in multiple languages', link: '/docs', color: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' },
  { icon: Webhook, title: 'Webhook Guide', desc: 'Learn webhook integration', link: '/webhooks', color: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400' },
  { icon: CreditCard, title: 'Test Payment', desc: 'Simulate a payment now', link: '/payment/new', color: 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400' },
];

export const SupportPage: React.FC = () => {
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [subject, setSubject] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Support ticket submitted! We\'ll respond within 24 hours.');
    setMessage('');
    setSubject('');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Hero */}
      <div className="bg-gradient-to-r from-violet-600 to-purple-700 rounded-2xl p-8 text-white">
        <div className="flex items-center gap-3 mb-3">
          <HelpCircle className="w-8 h-8" />
          <h2 className="text-2xl font-bold">How can we help?</h2>
        </div>
        <p className="text-violet-200">
          Find answers to common questions or reach out to our support team.
        </p>
      </div>

      {/* Quick Resources */}
      <div>
        <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Quick Resources</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {resources.map((r) => (
            <a key={r.title} href={r.link} className="block">
              <Card hover padding="sm" className="text-center">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-2 ${r.color}`}>
                  <r.icon className="w-5 h-5" />
                </div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{r.title}</p>
                <p className="text-xs text-gray-400 mt-0.5">{r.desc}</p>
              </Card>
            </a>
          ))}
        </div>
      </div>

      {/* FAQs */}
      <Card>
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Frequently Asked Questions</h3>
        <div className="space-y-2">
          {faqs.map((faq, idx) => (
            <div key={idx} className="border border-gray-100 dark:border-gray-800 rounded-xl overflow-hidden">
              <button
                onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
              >
                <span className="text-sm font-medium text-gray-900 dark:text-white pr-4">{faq.q}</span>
                {expandedFaq === idx
                  ? <ChevronUp className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  : <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />}
              </button>
              {expandedFaq === idx && (
                <div className="px-4 pb-4 border-t border-gray-100 dark:border-gray-800">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-3 leading-relaxed">{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Contact Form */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="sm:col-span-2">
          <Card>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Contact Support</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Subject</label>
                <input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Brief description of your issue"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Message</label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={5}
                  placeholder="Describe your issue in detail..."
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm resize-none"
                />
              </div>
              <Button type="submit" variant="primary" icon={<Mail className="w-4 h-4" />}>
                Submit Support Ticket
              </Button>
            </form>
          </Card>
        </div>

        <div className="space-y-3">
          <Card padding="sm">
            <div className="flex items-center gap-2 mb-2">
              <MessageCircle className="w-5 h-5 text-violet-600 dark:text-violet-400" />
              <p className="font-medium text-gray-900 dark:text-white text-sm">Live Chat</p>
            </div>
            <p className="text-xs text-gray-400 mb-3">Available Mon–Fri, 9am–6pm EST</p>
            <Button variant="outline" size="sm" className="w-full" onClick={() => toast.success('Chat starting...')}>
              Start Chat
            </Button>
          </Card>

          <Card padding="sm">
            <div className="flex items-center gap-2 mb-2">
              <Mail className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <p className="font-medium text-gray-900 dark:text-white text-sm">Email Support</p>
            </div>
            <p className="text-xs text-gray-400 mb-1">Response within 24 hours</p>
            <a href="mailto:support@paymock.dev" className="text-xs text-violet-600 dark:text-violet-400 hover:underline">
              support@paymock.dev
            </a>
          </Card>

          <Card padding="sm">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              <p className="font-medium text-gray-900 dark:text-white text-sm">System Status</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">All Systems Operational</span>
            </div>
            <a href="#" className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 mt-2">
              Status Page <ExternalLink className="w-3 h-3" />
            </a>
          </Card>
        </div>
      </div>
    </div>
  );
};
