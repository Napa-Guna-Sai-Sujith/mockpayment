import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen, Code2, Copy, Check, ChevronRight, Zap, Globe,
  ShoppingCart, GraduationCap, Smartphone, Server, ExternalLink,
  CheckCircle2, AlertCircle, ArrowRight, Terminal, Package
} from 'lucide-react';
import { useApiKeyStore } from '../../store/apiKeyStore';
import { copyToClipboard } from '../../utils/helpers';
import toast from 'react-hot-toast';

const PROJECT_TYPES = [
  {
    id: 'ecommerce',
    icon: ShoppingCart,
    title: 'E-Commerce Store',
    desc: 'Add payments to your online shop',
    color: 'from-violet-500 to-purple-600',
    bg: 'bg-violet-50 dark:bg-violet-900/20',
    iconColor: 'text-violet-600 dark:text-violet-400',
    tags: ['Cart', 'Orders', 'Checkout'],
  },
  {
    id: 'college',
    icon: GraduationCap,
    title: 'College Fee Portal',
    desc: 'Student fee collection system',
    color: 'from-blue-500 to-cyan-600',
    bg: 'bg-blue-50 dark:bg-blue-900/20',
    iconColor: 'text-blue-600 dark:text-blue-400',
    tags: ['Fees', 'Receipts', 'Students'],
  },
  {
    id: 'webapp',
    icon: Globe,
    title: 'SaaS / Web App',
    desc: 'Subscription & one-time payments',
    color: 'from-emerald-500 to-teal-600',
    bg: 'bg-emerald-50 dark:bg-emerald-900/20',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    tags: ['Subscriptions', 'Plans', 'Billing'],
  },
  {
    id: 'mobile',
    icon: Smartphone,
    title: 'Mobile App',
    desc: 'In-app purchase integration',
    color: 'from-orange-500 to-amber-600',
    bg: 'bg-orange-50 dark:bg-orange-900/20',
    iconColor: 'text-orange-600 dark:text-orange-400',
    tags: ['React Native', 'Flutter', 'Android'],
  },
];

const STACK_CODES: Record<string, Record<string, string>> = {
  ecommerce: {
    'React.js': `// 1. Install PayMock SDK
// npm install @paymock/react

import { PayMockCheckout } from '@paymock/react';

export default function CheckoutPage({ cart }) {
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const handlePaymentSuccess = (transaction) => {
    console.log('Payment ID:', transaction.transactionId);
    // ✅ Redirect to order confirmation
    router.push(\`/order-success?txn=\${transaction.transactionId}\`);
  };

  const handlePaymentFailed = (error) => {
    console.error('Payment failed:', error);
    alert('Payment failed. Please try again.');
  };

  return (
    <PayMockCheckout
      publishableKey="pk_test_YOUR_KEY"
      amount={total * 100}         // Amount in smallest currency unit
      currency="INR"
      name="My E-Commerce Store"
      description={\`Order for \${cart.length} items\`}
      customerEmail="customer@example.com"
      onSuccess={handlePaymentSuccess}
      onFailure={handlePaymentFailed}
      theme={{ color: '#7c3aed' }}
    />
  );
}`,
    'Node.js Backend': `// server.js — Create order + verify payment
const express = require('express');
const PayMock = require('@paymock/node');

const app = express();
const paymock = new PayMock('sk_test_YOUR_SECRET_KEY');

app.use(express.json());

// Step 1: Create payment intent
app.post('/api/create-order', async (req, res) => {
  try {
    const { amount, currency, items } = req.body;

    const payment = await paymock.payments.create({
      amount,
      currency,
      description: \`Order: \${items.map(i => i.name).join(', ')}\`,
      metadata: {
        orderId: generateOrderId(),
        itemCount: items.length,
      },
    });

    res.json({
      transactionId: payment.transactionId,
      publishableKey: 'pk_test_YOUR_KEY',
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Step 2: Verify and fulfill order
app.post('/api/verify-payment', async (req, res) => {
  const { transactionId } = req.body;

  const payment = await paymock.payments.verify(transactionId);

  if (payment.status === 'success') {
    // Save order to database
    await db.orders.create({ transactionId, status: 'confirmed' });
    res.json({ success: true, orderId: payment.metadata.orderId });
  } else {
    res.status(400).json({ success: false, error: 'Payment not successful' });
  }
});

app.listen(3001);`,
    'PHP': `<?php
// checkout.php — Simple PHP integration

require 'vendor/autoload.php';

$paymock = new PayMock\\Client('sk_test_YOUR_SECRET_KEY');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $amount  = (float) $_POST['amount'];
    $items   = json_decode($_POST['items'], true);

    try {
        // Create payment
        $payment = $paymock->payments->create([
            'amount'       => $amount,
            'currency'     => 'INR',
            'method'       => 'card',
            'description'  => 'Order #' . uniqid(),
            'customerEmail'=> $_POST['email'],
            'cardNumber'   => $_POST['card_number'],
            'cardExpiry'   => $_POST['card_expiry'],
            'cardCvc'      => $_POST['card_cvc'],
        ]);

        if ($payment['status'] === 'success') {
            // Save to DB
            $stmt = $pdo->prepare(
              "INSERT INTO orders (txn_id, amount, status) VALUES (?, ?, 'paid')"
            );
            $stmt->execute([$payment['transactionId'], $amount]);

            header("Location: success.php?txn=" . $payment['transactionId']);
        } else {
            echo "Payment declined. Try card: 4242 4242 4242 4242";
        }
    } catch (Exception $e) {
        echo "Error: " . $e->getMessage();
    }
}
?>`,
    'Python/Django': `# views.py — Django payment integration

import json
import requests
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from .models import Order

PAYMOCK_SECRET = 'sk_test_YOUR_SECRET_KEY'
PAYMOCK_BASE   = 'https://api.paymock.dev'

headers = {
    'Authorization': f'Bearer {PAYMOCK_SECRET}',
    'Content-Type': 'application/json',
}

@csrf_exempt
def create_payment(request):
    """Endpoint called from checkout form"""
    if request.method != 'POST':
        return JsonResponse({'error': 'POST only'}, status=405)

    data = json.loads(request.body)

    response = requests.post(f'{PAYMOCK_BASE}/payment/create', headers=headers, json={
        'amount':        data['amount'],
        'currency':      'INR',
        'method':        data['method'],
        'description':   f"Order #{data['order_id']}",
        'customerEmail': data['email'],
        'cardNumber':    data.get('card_number'),
        'cardExpiry':    data.get('card_expiry'),
        'cardCvc':       data.get('card_cvc'),
    })

    payment = response.json()

    if payment.get('status') == 'success':
        # Fulfill order
        Order.objects.filter(id=data['order_id']).update(
            transaction_id=payment['transactionId'],
            status='paid'
        )
        return JsonResponse({'success': True, 'txn': payment['transactionId']})

    return JsonResponse({'success': False, 'error': 'Payment declined'}, status=402)`,
  },

  college: {
    'React.js': `// CollegeFeePayment.jsx — Student fee portal

import { useState } from 'react';

const PAYMOCK_KEY = 'pk_test_YOUR_KEY';

export default function FeePaymentForm({ student }) {
  const [loading, setLoading] = useState(false);
  const [receipt, setReceipt]   = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.target);

    const res = await fetch('/api/pay-fee', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentId:   student.id,
        rollNumber:  student.rollNumber,
        feeType:     formData.get('feeType'),
        semester:    formData.get('semester'),
        amount:      student.feeDue,
        cardNumber:  formData.get('cardNumber'),
        cardExpiry:  formData.get('expiry'),
        cardCvc:     formData.get('cvc'),
      }),
    });

    const data = await res.json();
    setLoading(false);

    if (data.success) {
      setReceipt(data);   // Show receipt
    } else {
      alert('Payment failed: ' + data.error);
    }
  };

  if (receipt) {
    return (
      <div className="receipt">
        <h2>✅ Fee Paid Successfully!</h2>
        <p>Transaction ID: {receipt.transactionId}</p>
        <p>Amount: ₹{receipt.amount}</p>
        <p>Student: {student.name} ({student.rollNumber})</p>
        <button onClick={() => window.print()}>🖨 Print Receipt</button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Pay College Fee — {student.name}</h2>

      <select name="feeType">
        <option value="tuition">Tuition Fee — ₹45,000</option>
        <option value="hostel">Hostel Fee — ₹30,000</option>
        <option value="exam">Exam Fee — ₹2,500</option>
        <option value="library">Library Fee — ₹1,000</option>
      </select>

      <select name="semester">
        {[1,2,3,4,5,6,7,8].map(s => (
          <option key={s} value={s}>Semester {s}</option>
        ))}
      </select>

      <input name="cardNumber" placeholder="4242 4242 4242 4242 (test)" />
      <input name="expiry"     placeholder="MM/YY" />
      <input name="cvc"        placeholder="123" />

      <button type="submit" disabled={loading}>
        {loading ? 'Processing...' : \`Pay ₹\${student.feeDue}\`}
      </button>
    </form>
  );
}`,
    'Node.js Backend': `// server.js — College Fee Backend

const express = require('express');
const axios   = require('axios');
const app     = express();
app.use(express.json());

const PAYMOCK_SECRET = 'sk_test_YOUR_SECRET_KEY';
const headers = {
  Authorization: \`Bearer \${PAYMOCK_SECRET}\`,
  'Content-Type': 'application/json',
};

// Fee payment endpoint
app.post('/api/pay-fee', async (req, res) => {
  const {
    studentId, rollNumber, feeType,
    semester, amount, cardNumber, cardExpiry, cardCvc,
  } = req.body;

  try {
    // 1. Process payment via PayMock
    const { data: payment } = await axios.post(
      'https://api.paymock.dev/payment/create',
      {
        amount,
        currency:      'INR',
        method:        'card',
        description:   \`\${feeType} Fee — Sem \${semester}\`,
        customerEmail: \`\${rollNumber}@college.edu\`,
        cardNumber,
        cardExpiry,
        cardCvc,
        metadata: { studentId, rollNumber, feeType, semester },
      },
      { headers }
    );

    if (payment.status !== 'success') {
      return res.status(402).json({ success: false, error: 'Payment declined' });
    }

    // 2. Save to your DB
    await db.fees.create({
      studentId,
      rollNumber,
      feeType,
      semester,
      amount,
      transactionId: payment.transactionId,
      paidAt:        new Date(),
    });

    // 3. Send receipt email (optional)
    await sendReceiptEmail(rollNumber, payment);

    res.json({
      success:       true,
      transactionId: payment.transactionId,
      amount,
      receiptUrl:    \`/receipts/\${payment.transactionId}\`,
    });

  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Webhook handler for payment events
app.post('/webhooks/paymock', express.raw({ type: 'application/json' }), (req, res) => {
  const event = JSON.parse(req.body);

  if (event.type === 'payment.success') {
    console.log('Fee paid:', event.data.transactionId);
    // Update DB, send confirmation email, etc.
  }

  res.json({ received: true });
});

app.listen(3001, () => console.log('Fee server running on :3001'));`,
    'Python/Flask': `# app.py — Flask college fee system

from flask import Flask, request, jsonify
import requests, json
from datetime import datetime

app = Flask(__name__)

PAYMOCK_SECRET = 'sk_test_YOUR_SECRET_KEY'
PAYMOCK_URL    = 'https://api.paymock.dev'

FEE_STRUCTURE = {
    'tuition': 45000,
    'hostel':  30000,
    'exam':     2500,
    'library':  1000,
}

@app.route('/pay-fee', methods=['POST'])
def pay_fee():
    data = request.json
    fee_type  = data.get('feeType', 'tuition')
    amount    = FEE_STRUCTURE.get(fee_type, 0)
    student   = data.get('studentId')
    roll_no   = data.get('rollNumber')

    # Call PayMock API
    response = requests.post(
        f'{PAYMOCK_URL}/payment/create',
        headers={'Authorization': f'Bearer {PAYMOCK_SECRET}'},
        json={
            'amount':        amount,
            'currency':      'INR',
            'method':        'card',
            'description':   f'{fee_type.title()} Fee',
            'customerEmail': f'{roll_no}@college.edu',
            'cardNumber':    data['cardNumber'],
            'cardExpiry':    data['cardExpiry'],
            'cardCvc':       data['cardCvc'],
            'metadata': {
                'studentId': student,
                'rollNumber': roll_no,
                'feeType':   fee_type,
            },
        }
    )

    payment = response.json()

    if payment.get('status') == 'success':
        # Save receipt
        save_receipt(student, roll_no, payment['transactionId'], amount, fee_type)
        return jsonify({
            'success':       True,
            'transactionId': payment['transactionId'],
            'amount':        amount,
            'message':       'Fee paid successfully',
        })

    return jsonify({'success': False, 'error': 'Payment failed'}), 402


def save_receipt(student_id, roll_no, txn_id, amount, fee_type):
    """Save payment receipt to database"""
    receipt = {
        'studentId':     student_id,
        'rollNumber':    roll_no,
        'transactionId': txn_id,
        'amount':        amount,
        'feeType':       fee_type,
        'paidAt':        datetime.now().isoformat(),
    }
    # db.receipts.insert_one(receipt)  # MongoDB
    print('Receipt saved:', receipt)


if __name__ == '__main__':
    app.run(debug=True, port=5000)`,
  },

  webapp: {
    'React.js': `// SubscriptionCheckout.jsx — SaaS billing

import { useState } from 'react';

const PLANS = {
  free:  { price: 0,    label: 'Free',       features: ['5 projects', '1 user'] },
  pro:   { price: 999,  label: 'Pro',        features: ['Unlimited', '5 users', 'Analytics'] },
  team:  { price: 2999, label: 'Team',       features: ['Everything', '25 users', 'Priority support'] },
};

export default function UpgradePage({ currentPlan, userEmail }) {
  const [selectedPlan, setSelectedPlan] = useState('pro');
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [loading, setLoading]           = useState(false);

  const plan   = PLANS[selectedPlan];
  const amount = billingCycle === 'annual'
    ? Math.floor(plan.price * 0.8)   // 20% annual discount
    : plan.price;

  const handleUpgrade = async () => {
    setLoading(true);
    const res = await fetch('/api/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + localStorage.token },
      body: JSON.stringify({ plan: selectedPlan, billingCycle, amount }),
    });
    const data = await res.json();
    setLoading(false);

    if (data.success) {
      alert('Subscription activated! Transaction: ' + data.transactionId);
    }
  };

  return (
    <div>
      <h2>Upgrade Your Plan</h2>

      <div className="billing-toggle">
        <button onClick={() => setBillingCycle('monthly')}>Monthly</button>
        <button onClick={() => setBillingCycle('annual')}>Annual (Save 20%)</button>
      </div>

      <div className="plans-grid">
        {Object.entries(PLANS).map(([key, p]) => (
          <div
            key={key}
            className={\`plan-card \${selectedPlan === key ? 'selected' : ''}\`}
            onClick={() => setSelectedPlan(key)}
          >
            <h3>{p.label}</h3>
            <p>₹{key === 'free' ? 0 : billingCycle === 'annual'
              ? Math.floor(p.price * 0.8) : p.price}/mo</p>
            <ul>{p.features.map(f => <li key={f}>✓ {f}</li>)}</ul>
          </div>
        ))}
      </div>

      {selectedPlan !== 'free' && (
        <button onClick={handleUpgrade} disabled={loading}>
          {loading ? 'Processing...' : \`Upgrade to \${plan.label} — ₹\${amount}/mo\`}
        </button>
      )}
    </div>
  );
}`,
    'Node.js Backend': `// subscription.js — SaaS subscription backend

const express = require('express');
const axios   = require('axios');
const router  = express.Router();

const PAYMOCK_SECRET = 'sk_test_YOUR_SECRET_KEY';

router.post('/subscribe', authenticate, async (req, res) => {
  const { plan, billingCycle, amount } = req.body;
  const user = req.user;

  try {
    // 1. Create payment
    const { data: payment } = await axios.post(
      'https://api.paymock.dev/payment/create',
      {
        amount,
        currency:      'INR',
        method:        'card',
        description:   \`\${plan} Plan — \${billingCycle} billing\`,
        customerEmail: user.email,
        metadata: {
          userId:       user.id,
          plan,
          billingCycle,
          startDate:    new Date().toISOString(),
          nextBillDate: getNextBillDate(billingCycle),
        },
      },
      { headers: { Authorization: \`Bearer \${PAYMOCK_SECRET}\` } }
    );

    if (payment.status !== 'success') {
      return res.status(402).json({ success: false, error: 'Payment failed' });
    }

    // 2. Update subscription in DB
    await db.users.update(
      { id: user.id },
      {
        plan,
        billingCycle,
        subscriptionStart:  new Date(),
        nextBillingDate:    getNextBillDate(billingCycle),
        paymentMethodLast4: payment.cardLast4,
        transactionId:      payment.transactionId,
      }
    );

    // 3. Schedule next billing (use a cron job or queue)
    await scheduleNextBilling(user.id, billingCycle, amount);

    res.json({ success: true, transactionId: payment.transactionId, plan });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

function getNextBillDate(cycle) {
  const now = new Date();
  if (cycle === 'annual') now.setFullYear(now.getFullYear() + 1);
  else now.setMonth(now.getMonth() + 1);
  return now.toISOString();
}

module.exports = router;`,
  },

  mobile: {
    'React Native': `// PaymentScreen.js — React Native

import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';

const PAYMOCK_SECRET = 'sk_test_YOUR_SECRET_KEY';

export default function PaymentScreen({ route, navigation }) {
  const { amount, description, orderId } = route.params;
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry]         = useState('');
  const [cvc, setCvc]               = useState('');
  const [loading, setLoading]       = useState(false);

  const processPayment = async () => {
    if (!cardNumber || !expiry || !cvc) {
      Alert.alert('Error', 'Please fill all card details');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('https://api.paymock.dev/payment/create', {
        method: 'POST',
        headers: {
          'Authorization': \`Bearer \${PAYMOCK_SECRET}\`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount,
          currency:      'INR',
          method:        'card',
          description,
          customerEmail: 'user@app.com',
          cardNumber:    cardNumber.replace(/\\s/g, ''),
          cardExpiry:    expiry,
          cardCvc:       cvc,
          metadata:      { orderId },
        }),
      });

      const payment = await response.json();

      if (payment.status === 'success') {
        navigation.navigate('PaymentSuccess', {
          transactionId: payment.transactionId,
          amount,
        });
      } else {
        Alert.alert('Payment Failed', 'Please check your card details');
      }
    } catch (err) {
      Alert.alert('Error', 'Network error. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ padding: 20 }}>
      <Text style={{ fontSize: 22, fontWeight: 'bold', marginBottom: 20 }}>
        Pay ₹{amount}
      </Text>
      <Text style={{ color: '#666', marginBottom: 20 }}>{description}</Text>

      <TextInput
        value={cardNumber}
        onChangeText={setCardNumber}
        placeholder="4242 4242 4242 4242"
        keyboardType="numeric"
        maxLength={19}
        style={inputStyle}
      />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <TextInput
          value={expiry}
          onChangeText={setExpiry}
          placeholder="MM/YY"
          maxLength={5}
          style={[inputStyle, { flex: 1 }]}
        />
        <TextInput
          value={cvc}
          onChangeText={setCvc}
          placeholder="CVC"
          maxLength={3}
          secureTextEntry
          style={[inputStyle, { flex: 1 }]}
        />
      </View>

      <TouchableOpacity
        onPress={processPayment}
        disabled={loading}
        style={{ backgroundColor: '#7c3aed', padding: 16, borderRadius: 12 }}
      >
        <Text style={{ color: 'white', textAlign: 'center', fontWeight: 'bold' }}>
          {loading ? 'Processing...' : \`Pay ₹\${amount}\`}
        </Text>
      </TouchableOpacity>

      <Text style={{ marginTop: 10, color: '#999', fontSize: 12, textAlign: 'center' }}>
        Test: Use 4242 4242 4242 4242 for success
      </Text>
    </View>
  );
}

const inputStyle = {
  borderWidth: 1, borderColor: '#ddd', borderRadius: 8,
  padding: 12, marginBottom: 12, fontSize: 16,
};`,
    'Flutter': `// payment_screen.dart — Flutter

import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';

class PaymentScreen extends StatefulWidget {
  final double amount;
  final String description;
  const PaymentScreen({required this.amount, required this.description});

  @override
  State<PaymentScreen> createState() => _PaymentScreenState();
}

class _PaymentScreenState extends State<PaymentScreen> {
  final cardCtrl   = TextEditingController();
  final expiryCtrl = TextEditingController();
  final cvcCtrl    = TextEditingController();
  bool loading = false;

  static const PAYMOCK_SECRET = 'sk_test_YOUR_SECRET_KEY';

  Future<void> processPayment() async {
    setState(() => loading = true);

    final response = await http.post(
      Uri.parse('https://api.paymock.dev/payment/create'),
      headers: {
        'Authorization': 'Bearer \$PAYMOCK_SECRET',
        'Content-Type': 'application/json',
      },
      body: jsonEncode({
        'amount':        widget.amount,
        'currency':      'INR',
        'method':        'card',
        'description':   widget.description,
        'customerEmail': 'user@flutter.app',
        'cardNumber':    cardCtrl.text.replaceAll(' ', ''),
        'cardExpiry':    expiryCtrl.text,
        'cardCvc':       cvcCtrl.text,
      }),
    );

    setState(() => loading = false);
    final payment = jsonDecode(response.body);

    if (payment['status'] == 'success') {
      Navigator.pushReplacement(context, MaterialPageRoute(
        builder: (_) => SuccessScreen(txnId: payment['transactionId']),
      ));
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Payment failed. Try test card.')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Payment')),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(children: [
          Text('Pay ₹\${widget.amount}',
            style: const TextStyle(fontSize: 28, fontWeight: FontWeight.bold)),
          const SizedBox(height: 20),
          TextField(controller: cardCtrl,
            decoration: const InputDecoration(labelText: 'Card Number'),
            keyboardType: TextInputType.number),
          Row(children: [
            Expanded(child: TextField(controller: expiryCtrl,
              decoration: const InputDecoration(labelText: 'MM/YY'))),
            const SizedBox(width: 10),
            Expanded(child: TextField(controller: cvcCtrl,
              decoration: const InputDecoration(labelText: 'CVC'),
              obscureText: true)),
          ]),
          const SizedBox(height: 20),
          SizedBox(width: double.infinity,
            child: ElevatedButton(
              onPressed: loading ? null : processPayment,
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF7c3aed), padding: const EdgeInsets.all(16)),
              child: Text(loading ? 'Processing...' : 'Pay ₹\${widget.amount}',
                style: const TextStyle(color: Colors.white, fontSize: 16)),
            )),
        ]),
      ),
    );
  }
}`,
  },
};

const CHECKLIST_ITEMS = [
  { id: 1, label: 'Create PayMock account & get API keys', link: '/api-keys', done: true },
  { id: 2, label: 'Copy your Publishable Key (pk_test_xxx)', link: '/api-keys', done: true },
  { id: 3, label: 'Copy your Secret Key (sk_test_xxx)', link: '/api-keys', done: true },
  { id: 4, label: 'Test a payment using test cards', link: '/payment/new', done: false },
  { id: 5, label: 'Configure webhook endpoint URL', link: '/webhooks', done: false },
  { id: 6, label: 'Integrate API into your project code', link: '/integration', done: false },
  { id: 7, label: 'Test success & failure scenarios', link: '/payment/new', done: false },
  { id: 8, label: 'Generate test receipts & verify data', link: '/transactions', done: false },
  { id: 9, label: 'Present dashboard analytics to faculty', link: '/analytics', done: false },
];

const ENV_TEMPLATE = `# .env file — Add to your project root
# ⚠️ NEVER commit this file to Git!

# PayMock API Keys (get from dashboard)
PAYMOCK_PUBLISHABLE_KEY=pk_test_YOUR_PUBLISHABLE_KEY_HERE
PAYMOCK_SECRET_KEY=sk_test_YOUR_SECRET_KEY_HERE
PAYMOCK_WEBHOOK_SECRET=whsec_YOUR_WEBHOOK_SECRET_HERE

# API Base URL
PAYMOCK_API_URL=https://api.paymock.dev

# Environment
NODE_ENV=development
PORT=3001

# Database (optional)
MONGODB_URI=mongodb://localhost:27017/myproject
# OR
DATABASE_URL=postgresql://localhost/myproject`;

export const IntegrationGuidePage: React.FC = () => {
  const { keys } = useApiKeyStore();
  const [selectedProject, setSelectedProject] = useState('college');
  const [selectedStack, setSelectedStack] = useState('Node.js Backend');
  const [checklist, setChecklist] = useState<Record<number, boolean>>({ 1: true, 2: true, 3: true });
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const activeKey = keys.find(k => k.isActive);

  const handleCopy = async (text: string, id: string) => {
    await copyToClipboard(text);
    setCopiedId(id);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const currentCodes = STACK_CODES[selectedProject] || {};
  const stackOptions = Object.keys(currentCodes);
  const currentCode = currentCodes[selectedStack] || currentCodes[stackOptions[0]] || '';
  const selectedProjectInfo = PROJECT_TYPES.find(p => p.id === selectedProject);

  const completedCount = Object.values(checklist).filter(Boolean).length;

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-900 via-violet-900 to-purple-900 p-8 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white blur-3xl" />
          <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full bg-violet-300 blur-3xl" />
        </div>
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <GraduationCap className="w-6 h-6 text-violet-300" />
            <span className="text-violet-300 font-semibold text-sm uppercase tracking-wider">College Project Guide</span>
          </div>
          <h1 className="text-3xl font-black mb-3">
            Integrate PayMock into<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-300 to-pink-300">
              your college project
            </span>
          </h1>
          <p className="text-violet-200 text-lg mb-6 max-w-xl">
            Step-by-step integration guide with ready-to-use code for every project type.
            Copy, paste, and your payment system is live.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/payment/new" className="flex items-center gap-2 px-5 py-2.5 bg-white text-violet-700 rounded-xl font-semibold text-sm hover:bg-violet-50 transition-colors">
              <Zap className="w-4 h-4" /> Test a Payment
            </Link>
            <Link to="/api-keys" className="flex items-center gap-2 px-5 py-2.5 bg-white/10 border border-white/20 text-white rounded-xl font-semibold text-sm hover:bg-white/20 transition-colors">
              Get API Keys <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Your Credentials */}
      {activeKey && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-violet-100 dark:bg-violet-900/30 rounded-lg flex items-center justify-center">
              <Zap className="w-4 h-4 text-violet-600 dark:text-violet-400" />
            </div>
            <h3 className="font-bold text-gray-900 dark:text-white">Your API Credentials</h3>
            <span className="ml-auto text-xs text-gray-400">Use these in your project</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { label: 'Publishable Key (Frontend)', value: activeKey.publishableKey, id: 'pk' },
              { label: 'Secret Key (Backend only)', value: activeKey.secretKey, id: 'sk' },
            ].map(({ label, value, id }) => (
              <div key={id} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">{label}</p>
                <div className="flex items-center gap-2">
                  <code className="text-xs font-mono text-violet-600 dark:text-violet-400 flex-1 truncate">{value}</code>
                  <button onClick={() => handleCopy(value, id)} className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700 flex-shrink-0">
                    {copiedId === id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 text-gray-400" />}
                  </button>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
            Never expose your Secret Key in frontend code or commit it to GitHub. Use .env files.
          </p>
        </div>
      )}

      {/* Project Type Selector */}
      <div>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Package className="w-5 h-5 text-violet-600 dark:text-violet-400" />
          Select Your Project Type
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {PROJECT_TYPES.map((project) => (
            <button
              key={project.id}
              onClick={() => {
                setSelectedProject(project.id);
                setSelectedStack(Object.keys(STACK_CODES[project.id])[0]);
              }}
              className={`p-4 rounded-2xl border-2 text-left transition-all group ${
                selectedProject === project.id
                  ? 'border-violet-500 bg-violet-50 dark:bg-violet-900/20 shadow-md shadow-violet-100 dark:shadow-violet-900/10'
                  : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 hover:border-violet-300 dark:hover:border-violet-700'
              }`}
            >
              <div className={`w-10 h-10 rounded-xl ${project.bg} flex items-center justify-center mb-3 ${project.iconColor}`}>
                <project.icon className="w-5 h-5" />
              </div>
              <p className={`font-bold text-sm mb-0.5 ${selectedProject === project.id ? 'text-violet-700 dark:text-violet-300' : 'text-gray-800 dark:text-gray-200'}`}>
                {project.title}
              </p>
              <p className="text-xs text-gray-400 mb-2">{project.desc}</p>
              <div className="flex flex-wrap gap-1">
                {project.tags.map(tag => (
                  <span key={tag} className="text-xs px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 rounded-md">{tag}</span>
                ))}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Code Section */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        {/* Tab Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
          <div className="flex items-center gap-2">
            <Code2 className="w-4 h-4 text-violet-600 dark:text-violet-400" />
            <span className="font-semibold text-gray-800 dark:text-white text-sm">
              {selectedProjectInfo?.title} — Integration Code
            </span>
          </div>
          <div className="flex gap-1 flex-wrap">
            {stackOptions.map(lang => (
              <button
                key={lang}
                onClick={() => setSelectedStack(lang)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  selectedStack === lang
                    ? 'bg-violet-600 text-white'
                    : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>

        {/* Code Block */}
        <div className="relative bg-gray-900">
          <button
            onClick={() => handleCopy(currentCode, 'code')}
            className="absolute top-3 right-3 z-10 flex items-center gap-1.5 px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-gray-300 hover:text-white rounded-lg text-xs font-medium transition-colors"
          >
            {copiedId === 'code' ? <><Check className="w-3.5 h-3.5 text-emerald-400" />Copied!</> : <><Copy className="w-3.5 h-3.5" />Copy Code</>}
          </button>
          <pre className="p-5 pt-12 text-sm font-mono text-gray-300 leading-relaxed overflow-x-auto max-h-[480px]">
            {currentCode}
          </pre>
        </div>

        {/* Footer Note */}
        <div className="px-5 py-3 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-800">
          <p className="text-xs text-gray-400 flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
            Replace <code className="bg-gray-200 dark:bg-gray-700 px-1 rounded text-xs font-mono">sk_test_YOUR_SECRET_KEY</code> with your actual key from the
            <Link to="/api-keys" className="text-violet-600 dark:text-violet-400 hover:underline mx-1">API Keys page</Link>.
          </p>
        </div>
      </div>

      {/* .env Template */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span className="font-semibold text-gray-800 dark:text-white text-sm">.env Configuration File</span>
            <span className="text-xs text-gray-400 ml-1">— Add to your project root</span>
          </div>
          <button
            onClick={() => handleCopy(activeKey
              ? ENV_TEMPLATE.replace('pk_test_YOUR_PUBLISHABLE_KEY_HERE', activeKey.publishableKey).replace('sk_test_YOUR_SECRET_KEY_HERE', activeKey.secretKey)
              : ENV_TEMPLATE, 'env')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-lg text-xs font-medium transition-colors"
          >
            {copiedId === 'env' ? <><Check className="w-3.5 h-3.5 text-emerald-500" />Copied!</> : <><Copy className="w-3.5 h-3.5" />Copy .env</>}
          </button>
        </div>
        <pre className="bg-gray-900 p-5 text-sm font-mono text-gray-300 leading-relaxed overflow-x-auto">
          {activeKey
            ? ENV_TEMPLATE.replace('pk_test_YOUR_PUBLISHABLE_KEY_HERE', activeKey.publishableKey).replace('sk_test_YOUR_SECRET_KEY_HERE', activeKey.secretKey)
            : ENV_TEMPLATE}
        </pre>
        <div className="px-5 py-3 bg-amber-50 dark:bg-amber-900/10 border-t border-amber-100 dark:border-amber-900/30">
          <p className="text-xs text-amber-700 dark:text-amber-400 flex items-center gap-2">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
            Add <code className="bg-amber-100 dark:bg-amber-900/40 px-1 rounded">.env</code> to your <code className="bg-amber-100 dark:bg-amber-900/40 px-1 rounded">.gitignore</code> file to avoid exposing your keys on GitHub!
          </p>
        </div>
      </div>

      {/* Integration Checklist */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-violet-600 dark:text-violet-400" />
            <h3 className="font-bold text-gray-900 dark:text-white">Integration Checklist</h3>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-24 h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-violet-500 to-emerald-500 rounded-full transition-all"
                style={{ width: `${(completedCount / CHECKLIST_ITEMS.length) * 100}%` }}
              />
            </div>
            <span className="text-xs font-semibold text-gray-500">{completedCount}/{CHECKLIST_ITEMS.length}</span>
          </div>
        </div>
        <div className="space-y-2.5">
          {CHECKLIST_ITEMS.map((item) => (
            <label
              key={item.id}
              className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors group ${
                checklist[item.id]
                  ? 'bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-200 dark:border-emerald-800'
                  : 'bg-gray-50 dark:bg-gray-800 border border-transparent hover:border-gray-200 dark:hover:border-gray-700'
              }`}
            >
              <input
                type="checkbox"
                checked={!!checklist[item.id]}
                onChange={() => setChecklist(prev => ({ ...prev, [item.id]: !prev[item.id] }))}
                className="w-4 h-4 rounded accent-violet-600 flex-shrink-0"
              />
              <span className={`flex-1 text-sm font-medium ${checklist[item.id] ? 'line-through text-gray-400 dark:text-gray-500' : 'text-gray-700 dark:text-gray-300'}`}>
                {item.label}
              </span>
              {item.link && !checklist[item.id] && (
                <Link to={item.link} className="flex-shrink-0 text-violet-600 dark:text-violet-400 hover:text-violet-700">
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              )}
              {checklist[item.id] && <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />}
            </label>
          ))}
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { icon: BookOpen, label: 'Full API Docs', path: '/docs', color: 'text-violet-600 dark:text-violet-400', bg: 'bg-violet-50 dark:bg-violet-900/20' },
          { icon: Zap, label: 'Test Payment', path: '/payment/new', color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-900/20' },
          { icon: Globe, label: 'Webhooks', path: '/webhooks', color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
          { icon: Server, label: 'Transactions', path: '/transactions', color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/20' },
        ].map(link => (
          <Link
            key={link.path}
            to={link.path}
            className="flex flex-col items-center gap-2 p-4 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 hover:border-violet-300 dark:hover:border-violet-700 hover:shadow-md transition-all text-center group"
          >
            <div className={`w-10 h-10 rounded-xl ${link.bg} flex items-center justify-center ${link.color}`}>
              <link.icon className="w-5 h-5" />
            </div>
            <span className="text-xs font-semibold text-gray-700 dark:text-gray-300 group-hover:text-violet-600 dark:group-hover:text-violet-400">{link.label}</span>
            <ChevronRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-violet-500" />
          </Link>
        ))}
      </div>
    </div>
  );
};
