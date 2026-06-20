import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Copy, Check, ChevronRight } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { useApiKeyStore } from '../../store/apiKeyStore';
import { copyToClipboard } from '../../utils/helpers';
import toast from 'react-hot-toast';

const endpoints = [
  {
    method: 'POST',
    path: '/api/auth/register',
    description: 'Register a new user account',
    auth: false,
    body: { name: 'string', email: 'string', password: 'string', company: 'string?' },
    response: { token: 'string', user: { id: 'string', name: 'string', email: 'string' } },
  },
  {
    method: 'POST',
    path: '/api/auth/login',
    description: 'Authenticate and get JWT token',
    auth: false,
    body: { email: 'string', password: 'string' },
    response: { token: 'string', user: { id: 'string', name: 'string', email: 'string' } },
  },
  {
    method: 'POST',
    path: '/api/keys/generate',
    description: 'Generate a new API key pair',
    auth: true,
    body: { name: 'string', mode: '"test" | "live"' },
    response: { publishableKey: 'string', secretKey: 'string', id: 'string' },
  },
  {
    method: 'POST',
    path: '/api/payment/create',
    description: 'Create and process a mock payment',
    auth: true,
    body: {
      amount: 'number',
      currency: '"USD" | "EUR" | "GBP" | "INR" | "JPY" | "AUD" | "CAD"',
      method: '"card" | "wallet" | "bank" | "upi"',
      description: 'string',
      customerEmail: 'string',
      cardNumber: 'string?',
      cardExpiry: 'string?',
      cardCvc: 'string?',
    },
    response: {
      transactionId: 'string',
      status: '"success" | "failed"',
      amount: 'number',
      currency: 'string',
    },
  },
  {
    method: 'POST',
    path: '/api/payment/verify',
    description: 'Verify a payment transaction',
    auth: true,
    body: { transactionId: 'string' },
    response: { transactionId: 'string', status: 'string', verified: 'boolean' },
  },
  {
    method: 'POST',
    path: '/api/payment/refund',
    description: 'Process a refund for a transaction',
    auth: true,
    body: { transactionId: 'string', amount: 'number?' },
    response: { transactionId: 'string', refundAmount: 'number', status: '"refunded"' },
  },
  {
    method: 'GET',
    path: '/api/transactions',
    description: 'Get paginated transaction list',
    auth: true,
    query: { page: 'number', limit: 'number', status: 'string', currency: 'string' },
    response: { transactions: 'Transaction[]', total: 'number', page: 'number' },
  },
  {
    method: 'GET',
    path: '/api/balance',
    description: 'Get virtual wallet balances',
    auth: true,
    response: { balances: '{ currency: string; amount: number }[]', totalUSD: 'number' },
  },
  {
    method: 'POST',
    path: '/api/webhooks/configure',
    description: 'Configure a webhook endpoint',
    auth: true,
    body: { url: 'string', events: 'string[]' },
    response: { id: 'string', url: 'string', secret: 'string' },
  },
];

const codeExamples: Record<string, Record<string, string>> = {
  'Create Payment': {
    'cURL': `curl -X POST https://api.paymock.dev/payment/create \\
  -H "Authorization: Bearer sk_test_xxxxx" \\
  -H "Content-Type: application/json" \\
  -d '{
    "amount": 100.00,
    "currency": "USD",
    "method": "card",
    "description": "Product purchase",
    "customerEmail": "customer@example.com",
    "cardNumber": "4242424242424242",
    "cardExpiry": "12/28",
    "cardCvc": "123"
  }'`,
    'JavaScript': `const response = await fetch('https://api.paymock.dev/payment/create', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer sk_test_xxxxx',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    amount: 100.00,
    currency: 'USD',
    method: 'card',
    description: 'Product purchase',
    customerEmail: 'customer@example.com',
    cardNumber: '4242424242424242',
    cardExpiry: '12/28',
    cardCvc: '123',
  }),
});
const payment = await response.json();
console.log(payment.transactionId); // TXN_xxx`,
    'Python': `import requests

response = requests.post(
    'https://api.paymock.dev/payment/create',
    headers={
        'Authorization': 'Bearer sk_test_xxxxx',
        'Content-Type': 'application/json',
    },
    json={
        'amount': 100.00,
        'currency': 'USD',
        'method': 'card',
        'description': 'Product purchase',
        'customerEmail': 'customer@example.com',
        'cardNumber': '4242424242424242',
        'cardExpiry': '12/28',
        'cardCvc': '123',
    }
)
payment = response.json()
print(payment['transactionId'])`,
    'PHP': `<?php
$client = new GuzzleHttp\\Client();

$response = $client->post('https://api.paymock.dev/payment/create', [
    'headers' => [
        'Authorization' => 'Bearer sk_test_xxxxx',
        'Content-Type' => 'application/json',
    ],
    'json' => [
        'amount' => 100.00,
        'currency' => 'USD',
        'method' => 'card',
        'description' => 'Product purchase',
        'customerEmail' => 'customer@example.com',
        'cardNumber' => '4242424242424242',
        'cardExpiry' => '12/28',
        'cardCvc' => '123',
    ],
]);
$payment = json_decode($response->getBody(), true);
echo $payment['transactionId'];`,
  },
  'Verify Payment': {
    'cURL': `curl -X POST https://api.paymock.dev/payment/verify \\
  -H "Authorization: Bearer sk_test_xxxxx" \\
  -H "Content-Type: application/json" \\
  -d '{"transactionId": "TXN_xxx"}'`,
    'JavaScript': `const verify = await fetch('https://api.paymock.dev/payment/verify', {
  method: 'POST',
  headers: { 'Authorization': 'Bearer sk_test_xxxxx', 'Content-Type': 'application/json' },
  body: JSON.stringify({ transactionId: 'TXN_xxx' }),
});
const result = await verify.json();
if (result.status === 'success') {
  // Payment verified, fulfill order
}`,
    'Python': `response = requests.post(
    'https://api.paymock.dev/payment/verify',
    headers={'Authorization': 'Bearer sk_test_xxxxx'},
    json={'transactionId': 'TXN_xxx'}
)
result = response.json()
if result['status'] == 'success':
    # Fulfill order`,
    'PHP': `$response = $client->post('https://api.paymock.dev/payment/verify', [
    'headers' => ['Authorization' => 'Bearer sk_test_xxxxx'],
    'json' => ['transactionId' => 'TXN_xxx'],
]);
$result = json_decode($response->getBody(), true);`,
  },
  'Webhook Verification': {
    'JavaScript': `const crypto = require('crypto');

app.post('/webhook', express.raw({type: 'application/json'}), (req, res) => {
  const signature = req.headers['paymock-signature'];
  const webhookSecret = process.env.PAYMOCK_WEBHOOK_SECRET;
  
  const expectedSig = crypto
    .createHmac('sha256', webhookSecret)
    .update(req.body)
    .digest('hex');
  
  if (\`sha256=\${expectedSig}\` !== signature) {
    return res.status(400).send('Invalid signature');
  }
  
  const event = JSON.parse(req.body);
  
  switch (event.type) {
    case 'payment.success':
      // Handle successful payment
      await fulfillOrder(event.data.transactionId);
      break;
    case 'payment.failed':
      // Handle failed payment
      await notifyCustomer(event.data.customerEmail);
      break;
    case 'payment.refunded':
      // Handle refund
      await processRefundRecord(event.data);
      break;
  }
  
  res.json({ received: true });
});`,
    'Python': `import hmac, hashlib

@app.route('/webhook', methods=['POST'])
def webhook():
    signature = request.headers.get('Paymock-Signature')
    expected = 'sha256=' + hmac.new(
        WEBHOOK_SECRET.encode(),
        request.data,
        hashlib.sha256
    ).hexdigest()
    
    if not hmac.compare_digest(signature, expected):
        return 'Invalid signature', 400
    
    event = request.json
    # Handle event...
    return {'received': True}`,
    'PHP': `<?php
$payload = file_get_contents('php://input');
$signature = $_SERVER['HTTP_PAYMOCK_SIGNATURE'];
$expected = 'sha256=' . hash_hmac('sha256', $payload, WEBHOOK_SECRET);

if (!hash_equals($expected, $signature)) {
    http_response_code(400);
    exit('Invalid signature');
}

$event = json_decode($payload, true);
// Handle $event['type']...`,
    'cURL': `# Test with cURL (development only)
curl -X POST http://localhost:3000/webhook \\
  -H "Content-Type: application/json" \\
  -H "Paymock-Signature: sha256=test_signature" \\
  -d '{"type":"payment.success","data":{"transactionId":"TXN_xxx"}}'`,
  },
};

const METHOD_COLORS: Record<string, string> = {
  GET: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  POST: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  PUT: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  DELETE: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

export const DocsPage: React.FC = () => {
  const { keys } = useApiKeyStore();
  const [activeSection, setActiveSection] = useState('overview');
  const [activeExample, setActiveExample] = useState('Create Payment');
  const [activeLang, setActiveLang] = useState('JavaScript');
  const [expandedEndpoint, setExpandedEndpoint] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const firstKey = keys.find(k => k.isActive);

  const handleCopy = async (text: string) => {
    await copyToClipboard(text);
    setCopied(true);
    toast.success('Copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const sections = ['overview', 'authentication', 'endpoints', 'examples', 'test-cards', 'webhooks', 'errors'];

  const currentCode = codeExamples[activeExample]?.[activeLang] || '';
  const availableLangs = Object.keys(codeExamples[activeExample] || {});

  return (
    <div className="flex gap-6">
      {/* Sidebar */}
      <div className="hidden lg:block w-52 flex-shrink-0">
        <div className="sticky top-6">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Documentation</p>
          <nav className="space-y-1">
            {sections.map((s) => (
              <button
                key={s}
                onClick={() => setActiveSection(s)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${
                  activeSection === s
                    ? 'bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-400'
                    : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
              >
                {s.replace('-', ' ')}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 space-y-8 min-w-0">
        {/* Overview */}
        <div id="overview">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-violet-50 dark:bg-violet-900/20 rounded-xl flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-violet-600 dark:text-violet-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">PayMock API Reference</h2>
              <p className="text-sm text-gray-400">Complete documentation for the PayMock REST API</p>
            </div>
          </div>

          <Card className="mb-4">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span className="font-medium text-gray-900 dark:text-white text-sm">Base URL</span>
            </div>
            <div className="bg-gray-900 rounded-xl px-4 py-3">
              <code className="text-sm text-emerald-400 font-mono">https://api.paymock.dev/v1</code>
            </div>
          </Card>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
            {[
              { label: 'Authentication', value: 'JWT Bearer Token', color: 'violet' },
              { label: 'Format', value: 'JSON', color: 'blue' },
              { label: 'Rate Limit', value: '1000 req/hour', color: 'emerald' },
            ].map((item) => (
              <div key={item.label} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                <p className="text-xs text-gray-400 mb-1">{item.label}</p>
                <p className="font-semibold text-gray-900 dark:text-white text-sm">{item.value}</p>
              </div>
            ))}
          </div>

          {firstKey && (
            <div className="bg-violet-50 dark:bg-violet-900/20 border border-violet-200 dark:border-violet-700 rounded-xl p-4">
              <p className="text-xs font-semibold text-violet-600 dark:text-violet-400 uppercase tracking-wider mb-2">Your Test Credentials</p>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500 w-28">Publishable Key:</span>
                  <code className="text-xs font-mono text-gray-700 dark:text-gray-300 flex-1 truncate">{firstKey.publishableKey}</code>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500 w-28">Secret Key:</span>
                  <code className="text-xs font-mono text-gray-700 dark:text-gray-300 flex-1">{firstKey.secretKey.substring(0, 20)}...</code>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Authentication */}
        <div id="authentication">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">Authentication</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            PayMock uses JWT Bearer tokens for API authentication. Include your secret key in the Authorization header for all requests.
          </p>
          <div className="rounded-xl overflow-hidden border border-gray-700 mb-4">
            <div className="bg-gray-800 px-4 py-2 flex items-center justify-between">
              <span className="text-xs text-gray-400">Authorization Header</span>
              <button onClick={() => handleCopy('Authorization: Bearer sk_test_xxxxx')} className="text-gray-400 hover:text-white">
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
            <pre className="bg-gray-900 px-4 py-3 text-sm text-green-400 font-mono">
              Authorization: Bearer sk_test_xxxxx
            </pre>
          </div>
          <div className="p-4 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-xl">
            <p className="text-sm text-amber-700 dark:text-amber-400">
              ⚠️ Never expose your secret key (sk_test_xxx) in client-side code. Use publishable keys (pk_test_xxx) for frontend integrations.
            </p>
          </div>
        </div>

        {/* Endpoints */}
        <div id="endpoints">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">API Endpoints</h3>
          <div className="space-y-2">
            {endpoints.map((ep) => (
              <div key={ep.path} className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
                <button
                  onClick={() => setExpandedEndpoint(expandedEndpoint === ep.path ? null : ep.path)}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors text-left"
                >
                  <span className={`px-2 py-0.5 rounded-md text-xs font-bold font-mono ${METHOD_COLORS[ep.method]}`}>
                    {ep.method}
                  </span>
                  <code className="text-sm font-mono text-gray-700 dark:text-gray-300 flex-1">{ep.path}</code>
                  {ep.auth && <Badge variant="purple" size="sm">Auth Required</Badge>}
                  <ChevronRight className={`w-4 h-4 text-gray-400 transition-transform ${expandedEndpoint === ep.path ? 'rotate-90' : ''}`} />
                </button>
                {expandedEndpoint === ep.path && (
                  <div className="px-4 pb-4 border-t border-gray-100 dark:border-gray-800">
                    <p className="text-sm text-gray-500 dark:text-gray-400 my-3">{ep.description}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {ep.body && (
                        <div>
                          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Request Body</p>
                          <div className="bg-gray-900 rounded-xl p-3 overflow-x-auto">
                            <pre className="text-xs text-gray-300 font-mono">{JSON.stringify(ep.body, null, 2)}</pre>
                          </div>
                        </div>
                      )}
                      <div>
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Response</p>
                        <div className="bg-gray-900 rounded-xl p-3 overflow-x-auto">
                          <pre className="text-xs text-gray-300 font-mono">{JSON.stringify(ep.response, null, 2)}</pre>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Code Examples */}
        <div id="examples">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">Code Examples</h3>
          <div className="flex flex-wrap gap-2 mb-3">
            {Object.keys(codeExamples).map((ex) => (
              <button
                key={ex}
                onClick={() => { setActiveExample(ex); setActiveLang(Object.keys(codeExamples[ex])[0]); }}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  activeExample === ex
                    ? 'bg-violet-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                {ex}
              </button>
            ))}
          </div>
          <div className="rounded-xl overflow-hidden border border-gray-700">
            <div className="bg-gray-800 px-4 py-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/70" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
                  <div className="w-3 h-3 rounded-full bg-green-500/70" />
                </div>
                <div className="flex gap-1 ml-2">
                  {availableLangs.map((lang) => (
                    <button
                      key={lang}
                      onClick={() => setActiveLang(lang)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                        activeLang === lang
                          ? 'bg-gray-600 text-white'
                          : 'text-gray-400 hover:text-white hover:bg-gray-700'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>
              <button
                onClick={() => handleCopy(currentCode)}
                className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <div className="bg-gray-900 overflow-x-auto max-h-[400px]">
              <pre className="p-4 text-sm text-gray-300 font-mono leading-relaxed">{currentCode}</pre>
            </div>
          </div>
        </div>

        {/* Test Cards */}
        <div id="test-cards">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">Test Card Numbers</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Use these card numbers in test mode. Use any future expiry date and any 3-digit CVC.
          </p>
          <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-800">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Card Number</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Brand</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Scenario</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {[
                  { number: '4242 4242 4242 4242', brand: 'Visa', scenario: 'Success', desc: 'Always succeeds' },
                  { number: '4000 0000 0000 0002', brand: 'Visa', scenario: 'Declined', desc: 'Generic decline' },
                  { number: '4000 0000 0000 9995', brand: 'Visa', scenario: 'Insufficient Funds', desc: 'Insufficient funds' },
                  { number: '5555 5555 5555 4444', brand: 'Mastercard', scenario: 'Success', desc: 'Always succeeds' },
                  { number: '3782 822463 10005', brand: 'Amex', scenario: 'Success', desc: 'Always succeeds' },
                  { number: '4000 0000 0000 3220', brand: 'Visa', scenario: '3D Secure', desc: 'Requires 3DS authentication' },
                  { number: '4000 0000 0000 0069', brand: 'Visa', scenario: 'Expired', desc: 'Expired card error' },
                  { number: '4000 0000 0000 0127', brand: 'Visa', scenario: 'Incorrect CVC', desc: 'CVC check fails' },
                ].map((card) => (
                  <tr key={card.number} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <code className="font-mono text-xs text-violet-600 dark:text-violet-400">{card.number}</code>
                        <button
                          onClick={() => handleCopy(card.number.replace(/\s/g, ''))}
                          className="text-gray-300 hover:text-gray-600"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{card.brand}</td>
                    <td className="px-4 py-3">
                      <Badge variant={card.scenario === 'Success' ? 'success' : 'danger'} size="sm">
                        {card.scenario}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400 text-xs">{card.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Error Codes */}
        <div id="errors">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">Error Codes</h3>
          <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-800">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">HTTP Status</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Error Code</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {[
                  { status: 200, code: 'success', desc: 'Request succeeded' },
                  { status: 400, code: 'invalid_request', desc: 'Missing or invalid parameters' },
                  { status: 401, code: 'unauthorized', desc: 'Invalid or missing API key' },
                  { status: 402, code: 'payment_declined', desc: 'Payment was declined by the issuer' },
                  { status: 403, code: 'forbidden', desc: 'Insufficient permissions' },
                  { status: 404, code: 'not_found', desc: 'Transaction not found' },
                  { status: 409, code: 'already_refunded', desc: 'Transaction already refunded' },
                  { status: 429, code: 'rate_limit_exceeded', desc: 'Too many requests, slow down' },
                  { status: 500, code: 'internal_error', desc: 'Internal server error' },
                ].map((err) => (
                  <tr key={err.code} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="px-4 py-3">
                      <span className={`font-mono font-bold text-sm ${
                        err.status < 300 ? 'text-emerald-600 dark:text-emerald-400' :
                        err.status < 500 ? 'text-amber-600 dark:text-amber-400' :
                        'text-red-500'
                      }`}>
                        {err.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <code className="text-xs font-mono text-violet-600 dark:text-violet-400">{err.code}</code>
                    </td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400 text-xs">{err.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
