import React, { useState } from 'react';
import { User, Bell, Shield, CreditCard, Trash2, Save, Camera } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import toast from 'react-hot-toast';

export const SettingsPage: React.FC = () => {
  const { user, updateUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');
  const [name, setName] = useState(user?.name || '');
  const [company, setCompany] = useState(user?.company || '');
  const [email] = useState(user?.email || '');
  const [notifications, setNotifications] = useState({
    paymentSuccess: true,
    paymentFailed: true,
    weeklyReport: true,
    apiAlerts: false,
    marketing: false,
  });

  const tabs = [
    { id: 'profile', icon: User, label: 'Profile' },
    { id: 'notifications', icon: Bell, label: 'Notifications' },
    { id: 'security', icon: Shield, label: 'Security' },
    { id: 'billing', icon: CreditCard, label: 'Billing' },
  ];

  const handleSaveProfile = () => {
    updateUser({ name, company });
    toast.success('Profile updated!');
  };

  return (
    <div className="max-w-3xl space-y-6">
      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-gray-100 dark:bg-gray-800 rounded-xl w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-white dark:bg-gray-900 text-violet-700 dark:text-violet-400 shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="space-y-4">
          <Card>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Profile Information</h3>
            <div className="flex items-center gap-4 mb-6">
              <div className="relative">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                  <span className="text-2xl font-bold text-white">{name.charAt(0).toUpperCase()}</span>
                </div>
                <button className="absolute bottom-0 right-0 w-6 h-6 bg-gray-900 rounded-full flex items-center justify-center border border-gray-700">
                  <Camera className="w-3 h-3 text-white" />
                </button>
              </div>
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">{user?.name}</p>
                <p className="text-sm text-gray-400">{user?.email}</p>
                <Badge variant={user?.plan === 'pro' ? 'purple' : 'neutral'} size="sm" className="mt-1">
                  {user?.plan?.toUpperCase()} Plan
                </Badge>
              </div>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Full Name</label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Company</label>
                  <input
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Your company"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Email Address</label>
                <input
                  value={email}
                  disabled
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 text-sm cursor-not-allowed"
                />
                <p className="text-xs text-gray-400 mt-1">Contact support to change your email address</p>
              </div>
              <Button variant="primary" size="sm" icon={<Save className="w-4 h-4" />} onClick={handleSaveProfile}>
                Save Changes
              </Button>
            </div>
          </Card>

          <Card className="border-red-200 dark:border-red-900 bg-red-50/50 dark:bg-red-900/10">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-red-700 dark:text-red-400 mb-1">Danger Zone</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">Permanently delete your account and all data</p>
              </div>
              <Button
                variant="danger"
                size="sm"
                icon={<Trash2 className="w-4 h-4" />}
                onClick={() => toast.error('Account deletion is disabled in demo mode')}
              >
                Delete Account
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Notifications Tab */}
      {activeTab === 'notifications' && (
        <Card>
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Notification Preferences</h3>
          <div className="space-y-4">
            {[
              { key: 'paymentSuccess' as const, label: 'Payment Success', desc: 'Notify when a payment succeeds' },
              { key: 'paymentFailed' as const, label: 'Payment Failed', desc: 'Notify when a payment fails' },
              { key: 'weeklyReport' as const, label: 'Weekly Report', desc: 'Weekly analytics summary' },
              { key: 'apiAlerts' as const, label: 'API Alerts', desc: 'Rate limit and error alerts' },
              { key: 'marketing' as const, label: 'Marketing Emails', desc: 'Product updates and offers' },
            ].map((notif) => (
              <div key={notif.key} className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-800 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{notif.label}</p>
                  <p className="text-xs text-gray-400">{notif.desc}</p>
                </div>
                <button
                  onClick={() => setNotifications(prev => ({ ...prev, [notif.key]: !prev[notif.key] }))}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                    notifications[notif.key] ? 'bg-violet-600' : 'bg-gray-200 dark:bg-gray-700'
                  }`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    notifications[notif.key] ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
              </div>
            ))}
          </div>
          <Button variant="primary" size="sm" className="mt-4" onClick={() => toast.success('Notification preferences saved!')}>
            Save Preferences
          </Button>
        </Card>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <div className="space-y-4">
          <Card>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Change Password</h3>
            <div className="space-y-3">
              {['Current Password', 'New Password', 'Confirm Password'].map((label) => (
                <div key={label}>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">{label}</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
                  />
                </div>
              ))}
              <Button variant="primary" size="sm" onClick={() => toast.success('Password updated!')}>
                Update Password
              </Button>
            </div>
          </Card>
          <Card>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Two-Factor Authentication</h3>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Add an extra layer of security</p>
                <Badge variant="warning" size="sm" className="mt-1">Not Enabled</Badge>
              </div>
              <Button variant="outline" size="sm" onClick={() => toast.success('2FA setup coming soon!')}>
                Enable 2FA
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Billing Tab */}
      {activeTab === 'billing' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { name: 'Free', price: '$0', features: ['Test mode only', '1000 requests/mo', 'Basic analytics', '1 webhook'], current: user?.plan === 'free' },
              { name: 'Pro', price: '$29', features: ['Test + Live mode', '50k requests/mo', 'Advanced analytics', '10 webhooks', 'Priority support'], current: user?.plan === 'pro', popular: true },
              { name: 'Enterprise', price: '$99', features: ['Unlimited requests', 'Custom reporting', 'SLA guarantee', 'Dedicated support', 'Custom integrations'], current: user?.plan === 'enterprise' },
            ].map((plan) => (
              <div key={plan.name} className={`rounded-2xl p-5 border-2 ${
                plan.current ? 'border-violet-500 bg-violet-50 dark:bg-violet-900/10' : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900'
              } relative`}>
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge variant="purple" size="sm">Popular</Badge>
                  </div>
                )}
                <p className="font-bold text-gray-900 dark:text-white">{plan.name}</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{plan.price}<span className="text-sm font-normal text-gray-400">/mo</span></p>
                <ul className="mt-3 space-y-1.5">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                      <span className="text-emerald-500">✓</span> {f}
                    </li>
                  ))}
                </ul>
                <Button
                  variant={plan.current ? 'secondary' : 'primary'}
                  size="sm"
                  className="w-full mt-4"
                  onClick={() => plan.current ? null : toast.success(`Upgrade to ${plan.name} coming soon!`)}
                  disabled={plan.current}
                >
                  {plan.current ? 'Current Plan' : 'Upgrade'}
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
