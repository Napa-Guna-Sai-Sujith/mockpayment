# PayMock — Developer Payment Gateway

> **The #1 mock payment gateway for college projects and developer testing.**

---

## 🚀 What is PayMock?

PayMock is a **fully functional mock payment gateway** that lets you build and test payment integrations for your college projects, web apps, and mobile apps — without using real money or real card numbers.

---

## 🎓 Perfect For College Projects

| Project Type | What You Get |
|---|---|
| E-Commerce Store | Cart → Checkout → Payment → Order confirmation |
| Fee Portal | Student fee collection with receipts |
| Hostel Management | Monthly rent + mess bill payments |
| Event Booking | Ticket purchase + QR generation |
| SaaS App | Subscription billing & plan management |
| Donation Portal | Crowdfunding with goal tracking |

---

## ✨ Core Features

### 🔑 Authentication System
- JWT-based login/register
- Protected dashboard routes
- Password reset flow
- Session persistence

### 💳 Payment Processing
- **4 payment methods**: Card, Wallet, Bank Transfer, UPI
- **7 currencies**: USD, EUR, GBP, INR, JPY, AUD, CAD
- **8 test card scenarios** (success, declined, insufficient funds, 3D Secure, etc.)
- Real-time success/failure simulation
- Full refund processing
- Transaction ID generation

### 🔐 API Key Management
- Publishable keys (pk_test_xxx) for frontend
- Secret keys (sk_test_xxx) for backend
- Test/Live mode toggle
- Key regeneration & revocation
- Secure masked display

### 🪝 Webhook System
- Configure webhook endpoints
- HMAC-SHA256 signature verification
- Retry mechanism (up to 3 attempts)
- Webhook simulation & testing
- Event logs

### 📊 Analytics Dashboard
- Revenue trends (7D, 14D, 30D)
- Success rate metrics
- Payment method breakdown
- Currency distribution
- Hourly activity patterns

### 🛍️ Order Management
- Full order lifecycle (Pending → Processing → Shipped → Delivered)
- Status updates
- Customer details
- Order refunds

### 🧾 Receipts & Invoices
- Printable payment receipts
- PDF-ready format
- CSV export
- Auto-generated receipt numbers

### 🎓 Integration Guide
- Step-by-step code for each project type
- Ready-to-use code in: React, Node.js, Python, PHP, Flutter, React Native
- .env template with your actual keys
- Integration checklist

### 📦 Project Templates
- 6 ready-to-use project starters
- One-command setup
- Pre-configured PayMock integration

---

## 🧪 Test Card Numbers

| Card Number | Scenario |
|---|---|
| `4242 4242 4242 4242` | ✅ Always succeeds |
| `4000 0000 0000 0002` | ❌ Always declined |
| `4000 0000 0000 9995` | 💸 Insufficient funds |
| `5555 5555 5555 4444` | ✅ Mastercard success |
| `3782 822463 10005` | ✅ Amex success |
| `4000 0000 0000 3220` | 🔐 3D Secure required |
| `4000 0000 0000 0069` | 📅 Expired card |
| `4000 0000 0000 0127` | 🔢 Incorrect CVC |

> Use any future expiry (e.g., `12/28`) and any 3-digit CVC (e.g., `123`)

---

## 🔌 Quick Integration

### Step 1: Get Your API Keys
Go to **API Keys** in the dashboard and copy your keys.

### Step 2: Add to Your .env
```env
PAYMOCK_SECRET_KEY=sk_test_YOUR_KEY
PAYMOCK_PUBLISHABLE_KEY=pk_test_YOUR_KEY
```

### Step 3: Create a Payment (Node.js)
```javascript
const res = await fetch('https://api.paymock.dev/payment/create', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${process.env.PAYMOCK_SECRET_KEY}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    amount: 999,
    currency: 'INR',
    method: 'card',
    description: 'Test Purchase',
    customerEmail: 'student@college.edu',
    cardNumber: '4242424242424242',
    cardExpiry: '12/28',
    cardCvc: '123',
  }),
});
const payment = await res.json();
// { transactionId: 'TXN_xxx', status: 'success' }
```

### Step 4: Verify the Payment
```javascript
const verify = await fetch('https://api.paymock.dev/payment/verify', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${process.env.PAYMOCK_SECRET_KEY}` },
  body: JSON.stringify({ transactionId: payment.transactionId }),
});
```

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login & get JWT |
| POST | `/api/keys/generate` | Generate API keys |
| POST | `/api/payment/create` | Process payment |
| POST | `/api/payment/verify` | Verify payment |
| POST | `/api/payment/refund` | Refund transaction |
| GET | `/api/transactions` | List transactions |
| GET | `/api/balance` | Get wallet balances |
| POST | `/api/webhooks/configure` | Setup webhook |

---

## 🪝 Webhook Events

| Event | When Fired |
|---|---|
| `payment.success` | Payment completed |
| `payment.failed` | Payment declined |
| `payment.refunded` | Refund processed |
| `payment.pending` | Payment pending |

### Verify Webhook Signature
```javascript
const crypto = require('crypto');
const signature = req.headers['paymock-signature'];
const expected = 'sha256=' + crypto
  .createHmac('sha256', process.env.PAYMOCK_WEBHOOK_SECRET)
  .update(req.body)
  .digest('hex');
if (signature !== expected) return res.status(400).send('Invalid');
```

---

## 📱 Supported Platforms

- ✅ React.js / Next.js
- ✅ Node.js / Express
- ✅ Python / Django / Flask
- ✅ PHP / Laravel
- ✅ React Native
- ✅ Flutter
- ✅ Any HTTP client

---

## 🔒 Security Notes

1. **Never expose Secret Keys** in frontend code
2. **Always use .env files** — add `.env` to `.gitignore`
3. **Verify webhook signatures** before processing events
4. **Use HTTPS** in production
5. **Rotate keys** if compromised

---

## 🎯 Demo Credentials

```
Email:    demo@paymock.dev
Password: demo1234
```

---

## 📞 Support

- 📧 Email: support@paymock.dev
- 💬 In-app: Dashboard → Support
- 📖 Docs: Dashboard → API Docs

---

*Built for developers, by developers. PayMock is a simulation tool only.*  
*No real money is processed.*
