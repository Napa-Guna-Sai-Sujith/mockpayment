import React from 'react';
import { Link } from 'react-router-dom';
import {
  Zap, Globe, Webhook, BarChart3, ArrowRight,
  CreditCard, CheckCircle, Star, Terminal, Lock, Repeat
} from 'lucide-react';

const features = [
  { icon: CreditCard, title: 'Mock Payments', desc: 'Test card, wallet, bank transfer & UPI flows without real charges. 8 test card scenarios.' },
  { icon: Globe, title: 'Multi-Currency', desc: 'USD, EUR, GBP, INR, JPY, AUD, CAD. Test globally from day one with mock exchange rates.' },
  { icon: Webhook, title: 'Webhooks', desc: 'Receive payment events with HMAC signature verification — just like Stripe & Razorpay.' },
  { icon: BarChart3, title: 'Analytics Dashboard', desc: 'Revenue charts, success rates, method breakdown, and hourly activity patterns.' },
  { icon: Lock, title: 'API Keys & Security', desc: 'Publishable + secret keys, JWT auth, rate limiting — production-ready patterns to learn from.' },
  { icon: Repeat, title: 'Orders & Receipts', desc: 'Full order lifecycle management, printable receipts, and CSV export for your records.' },
];

const testCards = [
  { number: '4242 4242 4242 4242', scenario: 'Success ✅', color: 'border-emerald-500/30 bg-emerald-950/30' },
  { number: '4000 0000 0000 0002', scenario: 'Declined ❌', color: 'border-red-500/30 bg-red-950/30' },
  { number: '4000 0000 0000 9995', scenario: 'Insuf. Funds 💸', color: 'border-amber-500/30 bg-amber-950/30' },
];

const languages = [
  { name: 'cURL', color: 'text-orange-400' },
  { name: 'JavaScript', color: 'text-yellow-400' },
  { name: 'Python', color: 'text-blue-400' },
  { name: 'PHP', color: 'text-purple-400' },
  { name: 'Ruby', color: 'text-red-400' },
  { name: 'Go', color: 'text-cyan-400' },
];

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Nav */}
      <nav className="border-b border-white/5 px-6 py-4 sticky top-0 z-50 bg-gray-950/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-purple-600 rounded-lg flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-xl">PayMock</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            {['Features', 'Docs', 'Pricing'].map((item) => (
              <a key={item} href={`#${item.toLowerCase()}`} className="text-sm text-gray-400 hover:text-white transition-colors">
                {item}
              </a>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <Link to="/auth/login" className="text-sm text-gray-400 hover:text-white transition-colors">Sign in</Link>
            <Link
              to="/auth/register"
              className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold rounded-xl transition-colors"
            >
              Get Started Free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-24 pb-20 px-6 relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 -left-32 w-[600px] h-[600px] bg-violet-600/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-purple-600/10 rounded-full blur-3xl" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-40 bg-gradient-to-b from-violet-500/30 to-transparent" />
        </div>

        <div className="max-w-5xl mx-auto text-center relative">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-sm font-medium mb-6">
            <Zap className="w-3.5 h-3.5" />
            Built for developers, by developers
          </div>

          <h1 className="text-5xl sm:text-7xl font-black mb-6 leading-tight">
            Test payments
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-purple-400">
              without limits
            </span>
          </h1>

          <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            The most developer-friendly mock payment gateway. Test payment integrations, webhooks,
            multi-currency support and refunds — all without touching real money.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link
              to="/auth/register"
              className="flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-violet-600 to-purple-600 text-white font-bold rounded-2xl hover:from-violet-700 hover:to-purple-700 transition-all shadow-xl shadow-violet-900/30 text-lg"
            >
              Start Building Free <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/auth/login"
              className="flex items-center gap-2 px-8 py-4 bg-white/5 border border-white/10 text-white font-semibold rounded-2xl hover:bg-white/10 transition-colors text-lg"
            >
              View Demo
            </Link>
          </div>

          {/* Code Preview */}
          <div className="max-w-3xl mx-auto">
            <div className="rounded-2xl overflow-hidden border border-white/10 shadow-2xl shadow-black/50">
              <div className="bg-gray-800 px-4 py-3 flex items-center gap-3">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/70" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
                  <div className="w-3 h-3 rounded-full bg-green-500/70" />
                </div>
                <div className="flex items-center gap-2 ml-2">
                  <Terminal className="w-3.5 h-3.5 text-gray-400" />
                  <span className="text-xs text-gray-400">payment.js</span>
                </div>
              </div>
              <div className="bg-gray-900 p-6 text-left overflow-x-auto">
                <pre className="text-sm font-mono leading-relaxed">
                  <span className="text-gray-500">// Create a mock payment</span>{'\n'}
                  <span className="text-blue-400">const</span>{' '}
                  <span className="text-white">response</span>{' '}
                  <span className="text-gray-400">=</span>{' '}
                  <span className="text-yellow-400">await</span>{' '}
                  <span className="text-white">fetch</span>
                  <span className="text-gray-400">(</span>
                  <span className="text-emerald-400">'https://api.paymock.dev/payment/create'</span>
                  <span className="text-gray-400">, {'{'}</span>{'\n'}
                  {'  '}<span className="text-white">method</span><span className="text-gray-400">:</span>{' '}
                  <span className="text-emerald-400">'POST'</span><span className="text-gray-400">,</span>{'\n'}
                  {'  '}<span className="text-white">headers</span><span className="text-gray-400">: {'{'}</span>{'\n'}
                  {'    '}<span className="text-emerald-400">'Authorization'</span><span className="text-gray-400">:</span>{' '}
                  <span className="text-emerald-400">`Bearer </span>
                  <span className="text-violet-400">$&#123;SK_TEST_KEY&#125;</span>
                  <span className="text-emerald-400">`</span><span className="text-gray-400">,</span>{'\n'}
                  {'  '}<span className="text-gray-400">{'}'}</span><span className="text-gray-400">,</span>{'\n'}
                  {'  '}<span className="text-white">body</span><span className="text-gray-400">:</span>{' '}
                  <span className="text-blue-400">JSON</span><span className="text-gray-400">.</span>
                  <span className="text-yellow-400">stringify</span>
                  <span className="text-gray-400">({'{'}</span>{'\n'}
                  {'    '}<span className="text-white">amount</span><span className="text-gray-400">:</span>{' '}
                  <span className="text-orange-400">9999</span><span className="text-gray-400">,</span>{'\n'}
                  {'    '}<span className="text-white">currency</span><span className="text-gray-400">:</span>{' '}
                  <span className="text-emerald-400">'USD'</span><span className="text-gray-400">,</span>{'\n'}
                  {'    '}<span className="text-white">method</span><span className="text-gray-400">:</span>{' '}
                  <span className="text-emerald-400">'card'</span><span className="text-gray-400">,</span>{'\n'}
                  {'    '}<span className="text-white">cardNumber</span><span className="text-gray-400">:</span>{' '}
                  <span className="text-emerald-400">'4242424242424242'</span><span className="text-gray-400">,</span>{'\n'}
                  {'  '}<span className="text-gray-400">{'})'}</span>{'\n'}
                  <span className="text-gray-400">{'}'}</span><span className="text-gray-400">);</span>{'\n\n'}
                  <span className="text-gray-500">// ✅ {"{ transactionId: 'TXN_xxx', status: 'success' }"}</span>
                </pre>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* College Project Section */}
      <section className="py-20 px-6 border-t border-white/5">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-sm font-medium mb-4">
              🎓 Perfect for College Projects
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold mb-3">Built for every kind of project</h2>
            <p className="text-gray-400">Complete integration guides and starter code for the most common college project types</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { icon: '🛒', name: 'E-Commerce', color: 'from-violet-500/20 to-purple-500/20 border-violet-500/20' },
              { icon: '🎓', name: 'Fee Portal', color: 'from-blue-500/20 to-cyan-500/20 border-blue-500/20' },
              { icon: '🏠', name: 'Hostel Mgmt', color: 'from-green-500/20 to-emerald-500/20 border-green-500/20' },
              { icon: '🎫', name: 'Event Booking', color: 'from-orange-500/20 to-amber-500/20 border-orange-500/20' },
              { icon: '💼', name: 'SaaS Billing', color: 'from-pink-500/20 to-rose-500/20 border-pink-500/20' },
              { icon: '❤️', name: 'Donation App', color: 'from-red-500/20 to-pink-500/20 border-red-500/20' },
            ].map((p) => (
              <div key={p.name} className={`p-4 rounded-2xl border bg-gradient-to-br ${p.color} text-center hover:scale-105 transition-transform`}>
                <div className="text-3xl mb-2">{p.icon}</div>
                <p className="text-sm font-semibold text-gray-300">{p.name}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link to="/auth/register" className="inline-flex items-center gap-2 px-6 py-3 bg-amber-500/10 border border-amber-500/30 text-amber-400 rounded-xl text-sm font-semibold hover:bg-amber-500/20 transition-colors">
              🎓 View Integration Guides <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 px-6 border-y border-white/5">
        <div className="max-w-5xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
          {[
            { value: '7', label: 'Currencies Supported' },
            { value: '4', label: 'Payment Methods' },
            { value: '8+', label: 'Test Card Scenarios' },
            { value: '6+', label: 'Project Templates' },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-purple-400">
                {stat.value}
              </p>
              <p className="text-gray-400 text-sm mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Everything you need to test payments</h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              A complete payment testing suite with all the tools developers need.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => (
              <div key={f.title} className="p-6 rounded-2xl bg-white/3 border border-white/5 hover:border-violet-500/30 hover:bg-violet-500/5 transition-all group">
                <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center mb-4 group-hover:bg-violet-500/20 transition-colors">
                  <f.icon className="w-6 h-6 text-violet-400" />
                </div>
                <h3 className="font-bold text-white mb-2">{f.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Test Cards */}
      <section className="py-20 px-6 bg-gradient-to-b from-transparent to-violet-950/20">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                Simulate any payment scenario
              </h2>
              <p className="text-gray-400 text-lg mb-6">
                Use our test card numbers to simulate successful payments, declines, insufficient funds, 
                3D Secure authentication, and more.
              </p>
              <ul className="space-y-3">
                {['8 unique test card scenarios', '4 payment methods supported', 'Real-time success/failure simulation', 'Complete transaction metadata'].map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-gray-300">
                    <CheckCircle className="w-5 h-5 text-violet-400 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-3">
              {testCards.map((card) => (
                <div key={card.number} className={`p-4 rounded-xl border ${card.color} flex items-center justify-between`}>
                  <div>
                    <code className="font-mono text-sm text-gray-300">{card.number}</code>
                    <div className="text-xs text-gray-500 mt-0.5">Any future expiry · Any CVC</div>
                  </div>
                  <span className="text-xs font-medium text-gray-300">{card.scenario}</span>
                </div>
              ))}
              <div className="p-4 rounded-xl border border-white/5 text-center">
                <p className="text-xs text-gray-500">+ 5 more test scenarios available in dashboard</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Languages */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Works with every stack</h2>
          <p className="text-gray-400 mb-8">Code examples in all major languages included in our documentation.</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            {languages.map((lang) => (
              <div key={lang.name} className="px-5 py-2.5 rounded-xl bg-white/5 border border-white/10">
                <span className={`font-semibold ${lang.color}`}>{lang.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="bg-gradient-to-br from-violet-600/20 to-purple-600/20 border border-violet-500/20 rounded-3xl p-12">
            <div className="flex justify-center mb-4">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-5 h-5 text-yellow-400 fill-yellow-400" />
              ))}
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Ready to streamline your payment testing?
            </h2>
            <p className="text-gray-400 text-lg mb-8">
              Join thousands of developers who test their payment integrations with PayMock.
            </p>
            <Link
              to="/auth/register"
              className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-violet-600 to-purple-600 text-white font-bold rounded-2xl hover:from-violet-700 hover:to-purple-700 transition-all shadow-xl shadow-violet-900/30 text-lg"
            >
              Get Started for Free <ArrowRight className="w-5 h-5" />
            </Link>
            <p className="text-sm text-gray-500 mt-4">No credit card required · Test mode forever free</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-gradient-to-br from-violet-500 to-purple-600 rounded-md flex items-center justify-center">
              <Zap className="w-3 h-3 text-white" />
            </div>
            <span className="font-bold text-gray-400">PayMock</span>
            <span className="text-gray-600 text-sm">· Developer Payment Gateway</span>
          </div>
          <p className="text-xs text-gray-600">
            © 2024 PayMock. Built for testing only. Not a real payment processor.
          </p>
        </div>
      </footer>
    </div>
  );
};
