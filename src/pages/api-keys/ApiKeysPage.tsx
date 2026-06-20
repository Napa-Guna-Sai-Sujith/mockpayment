import React, { useState } from 'react';
import { Plus, RefreshCw, Trash2, Key, Shield, Eye, EyeOff, Copy, Check, AlertTriangle } from 'lucide-react';
import { useApiKeyStore } from '../../store/apiKeyStore';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';
import { ApiKey } from '../../types';
import { formatDate, formatRelativeTime, copyToClipboard } from '../../utils/helpers';
import toast from 'react-hot-toast';

export const ApiKeysPage: React.FC = () => {
  const { keys, mode, generateKeys, revokeKey, regenerateKey, toggleMode } = useApiKeyStore();
  const [newKeyModal, setNewKeyModal] = useState(false);
  const [revokeModal, setRevokeModal] = useState<ApiKey | null>(null);
  const [regenerateModal, setRegenerateModal] = useState<ApiKey | null>(null);
  const [newKeyName, setNewKeyName] = useState('');
  const [newlyCreated, setNewlyCreated] = useState<ApiKey | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});

  const handleCopy = async (text: string, id: string) => {
    await copyToClipboard(text);
    setCopiedId(id);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleGenerate = () => {
    if (!newKeyName.trim()) { toast.error('Enter a key name'); return; }
    const key = generateKeys(newKeyName);
    setNewlyCreated(key);
    setNewKeyModal(false);
    setNewKeyName('');
    toast.success('API key generated!');
  };

  const handleRevoke = (key: ApiKey) => {
    revokeKey(key.id);
    setRevokeModal(null);
    toast.success('API key revoked');
  };

  const handleRegenerate = (key: ApiKey) => {
    const updated = regenerateKey(key.id);
    setNewlyCreated(updated);
    setRegenerateModal(null);
    toast.success('API key regenerated – save your new keys!');
  };

  const toggleReveal = (id: string) => {
    setRevealedKeys(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const maskKey = (key: string) => {
    return `${key.substring(0, 12)}${'•'.repeat(16)}${key.slice(-4)}`;
  };

  const activeKeys = keys.filter(k => k.isActive);
  const revokedKeys = keys.filter(k => !k.isActive);

  return (
    <div className="space-y-6">
      {/* Mode Toggle Banner */}
      <div className={`rounded-2xl p-5 flex items-center justify-between border ${
        mode === 'test'
          ? 'bg-amber-50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-800'
          : 'bg-emerald-50 dark:bg-emerald-900/10 border-emerald-200 dark:border-emerald-800'
      }`}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
            mode === 'test' ? 'bg-amber-100 dark:bg-amber-900/30' : 'bg-emerald-100 dark:bg-emerald-900/30'
          }`}>
            <Shield className={`w-5 h-5 ${mode === 'test' ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`} />
          </div>
          <div>
            <p className={`font-semibold ${mode === 'test' ? 'text-amber-800 dark:text-amber-300' : 'text-emerald-800 dark:text-emerald-300'}`}>
              {mode === 'test' ? 'Test Mode' : 'Live Mode'} Active
            </p>
            <p className={`text-sm ${mode === 'test' ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
              {mode === 'test'
                ? 'Using test keys – no real charges'
                : 'Using live keys – real payments enabled'}
            </p>
          </div>
        </div>
        <button
          onClick={toggleMode}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
            mode === 'test'
              ? 'bg-amber-600 hover:bg-amber-700 text-white'
              : 'bg-emerald-600 hover:bg-emerald-700 text-white'
          }`}
        >
          Switch to {mode === 'test' ? 'Live' : 'Test'}
        </button>
      </div>

      {/* Newly Created Key Alert */}
      {newlyCreated && (
        <div className="bg-violet-50 dark:bg-violet-900/20 border border-violet-200 dark:border-violet-700 rounded-2xl p-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-violet-100 dark:bg-violet-900/40 rounded-xl flex items-center justify-center flex-shrink-0">
              <Key className="w-5 h-5 text-violet-600 dark:text-violet-400" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-violet-800 dark:text-violet-300 mb-0.5">
                🎉 New keys generated – save them now!
              </p>
              <p className="text-sm text-violet-600 dark:text-violet-400 mb-4">
                The secret key will only be shown once. Store it securely.
              </p>
              <div className="space-y-2">
                <div>
                  <p className="text-xs font-semibold text-violet-600 dark:text-violet-400 mb-1">PUBLISHABLE KEY</p>
                  <KeyCopyRow value={newlyCreated.publishableKey} id={`pub-${newlyCreated.id}`} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-violet-600 dark:text-violet-400 mb-1">SECRET KEY</p>
                  <KeyCopyRow value={newlyCreated.secretKey} id={`sec-${newlyCreated.id}`} isSecret />
                </div>
              </div>
              <button
                onClick={() => setNewlyCreated(null)}
                className="mt-3 text-xs text-violet-500 hover:text-violet-700 underline"
              >
                I've saved my keys, dismiss this
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Active Keys */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-900 dark:text-white">Active API Keys ({activeKeys.length})</h3>
          <Button
            variant="primary"
            size="sm"
            icon={<Plus className="w-4 h-4" />}
            onClick={() => setNewKeyModal(true)}
          >
            Generate New Key
          </Button>
        </div>
        <div className="space-y-3">
          {activeKeys.map((key) => (
            <Card key={key.id}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-violet-50 dark:bg-violet-900/20 rounded-xl flex items-center justify-center">
                    <Key className="w-5 h-5 text-violet-600 dark:text-violet-400" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-gray-900 dark:text-white">{key.name}</p>
                      <Badge variant={key.mode === 'test' ? 'warning' : 'success'} size="sm">
                        {key.mode}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-400">
                      Created {formatDate(key.createdAt)}
                      {key.lastUsed && ` · Last used ${formatRelativeTime(key.lastUsed)}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setRegenerateModal(key)}
                    className="p-2 rounded-lg text-gray-400 hover:text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-900/20 transition-colors"
                    title="Regenerate"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setRevokeModal(key)}
                    className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    title="Revoke"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Publishable Key</p>
                  <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2.5 border border-gray-200 dark:border-gray-700">
                    <code className="text-xs font-mono text-gray-700 dark:text-gray-300 flex-1 truncate">
                      {revealedKeys[`pub_${key.id}`] ? key.publishableKey : maskKey(key.publishableKey)}
                    </code>
                    <button onClick={() => toggleReveal(`pub_${key.id}`)} className="text-gray-400 hover:text-gray-600 flex-shrink-0">
                      {revealedKeys[`pub_${key.id}`] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                    <button onClick={() => handleCopy(key.publishableKey, `pub_${key.id}`)} className="text-gray-400 hover:text-gray-600 flex-shrink-0">
                      {copiedId === `pub_${key.id}` ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Secret Key</p>
                  <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2.5 border border-gray-200 dark:border-gray-700">
                    <code className="text-xs font-mono text-gray-700 dark:text-gray-300 flex-1 truncate">
                      {revealedKeys[`sec_${key.id}`] ? key.secretKey : maskKey(key.secretKey)}
                    </code>
                    <button onClick={() => toggleReveal(`sec_${key.id}`)} className="text-gray-400 hover:text-gray-600 flex-shrink-0">
                      {revealedKeys[`sec_${key.id}`] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                    <button onClick={() => handleCopy(key.secretKey, `sec_${key.id}`)} className="text-gray-400 hover:text-gray-600 flex-shrink-0">
                      {copiedId === `sec_${key.id}` ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
          {activeKeys.length === 0 && (
            <Card>
              <div className="text-center py-8">
                <Key className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 dark:text-gray-400 text-sm">No active API keys</p>
                <Button variant="primary" size="sm" className="mt-3" onClick={() => setNewKeyModal(true)}>
                  Generate First Key
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Revoked Keys */}
      {revokedKeys.length > 0 && (
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Revoked Keys ({revokedKeys.length})</h3>
          <div className="space-y-2">
            {revokedKeys.map((key) => (
              <div key={key.id} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 opacity-60">
                <Key className="w-4 h-4 text-gray-400" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{key.name}</p>
                  <p className="text-xs text-gray-400">Revoked · {formatDate(key.createdAt)}</p>
                </div>
                <Badge variant="neutral" size="sm">Revoked</Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Security Notes */}
      <Card className="border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-900/10">
        <div className="flex gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-800 dark:text-amber-300 text-sm">Security Best Practices</p>
            <ul className="text-xs text-amber-700 dark:text-amber-400 mt-2 space-y-1 list-disc list-inside">
              <li>Never expose your secret key in client-side code or public repositories</li>
              <li>Use environment variables to store API keys</li>
              <li>Rotate keys regularly and immediately if compromised</li>
              <li>Use publishable keys for frontend, secret keys for backend only</li>
              <li>Enable webhook signature verification for production</li>
            </ul>
          </div>
        </div>
      </Card>

      {/* Generate Modal */}
      <Modal
        isOpen={newKeyModal}
        onClose={() => setNewKeyModal(false)}
        title="Generate New API Key"
        size="sm"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setNewKeyModal(false)}>Cancel</Button>
            <Button variant="primary" size="sm" onClick={handleGenerate}>Generate</Button>
          </>
        }
      >
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Key Name</label>
          <input
            value={newKeyName}
            onChange={(e) => setNewKeyName(e.target.value)}
            placeholder="e.g., Production Backend, Mobile App"
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 text-sm"
            onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
          />
          <p className="text-xs text-gray-400 mt-2">
            A pair of publishable and secret keys will be generated in {mode} mode.
          </p>
        </div>
      </Modal>

      {/* Revoke Modal */}
      <Modal
        isOpen={!!revokeModal}
        onClose={() => setRevokeModal(null)}
        title="Revoke API Key"
        size="sm"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setRevokeModal(null)}>Cancel</Button>
            <Button variant="danger" size="sm" onClick={() => revokeModal && handleRevoke(revokeModal)}>Revoke Key</Button>
          </>
        }
      >
        <div className="text-center py-2">
          <div className="w-14 h-14 bg-red-50 dark:bg-red-900/20 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Trash2 className="w-7 h-7 text-red-500" />
          </div>
          <p className="text-gray-700 dark:text-gray-300 text-sm">
            Are you sure you want to revoke <strong>{revokeModal?.name}</strong>? Any integrations using this key will stop working immediately.
          </p>
        </div>
      </Modal>

      {/* Regenerate Modal */}
      <Modal
        isOpen={!!regenerateModal}
        onClose={() => setRegenerateModal(null)}
        title="Regenerate API Key"
        size="sm"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setRegenerateModal(null)}>Cancel</Button>
            <Button variant="primary" size="sm" onClick={() => regenerateModal && handleRegenerate(regenerateModal)}>Regenerate</Button>
          </>
        }
      >
        <div className="text-center py-2">
          <div className="w-14 h-14 bg-violet-50 dark:bg-violet-900/20 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <RefreshCw className="w-7 h-7 text-violet-500" />
          </div>
          <p className="text-gray-700 dark:text-gray-300 text-sm">
            Regenerating will invalidate your current keys. Update all integrations with the new keys.
          </p>
        </div>
      </Modal>
    </div>
  );
};

const KeyCopyRow: React.FC<{ value: string; id: string; isSecret?: boolean }> = ({ value, isSecret }) => {
  const [copied, setCopied] = useState(false);
  const [revealed, setRevealed] = useState(!isSecret);

  const handleCopy = async () => {
    await copyToClipboard(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex items-center gap-2 bg-white dark:bg-gray-900 rounded-xl px-3 py-2.5 border border-violet-200 dark:border-violet-700">
      <code className="text-xs font-mono text-gray-700 dark:text-gray-300 flex-1 truncate">
        {revealed ? value : `${value.substring(0, 12)}${'•'.repeat(16)}${value.slice(-4)}`}
      </code>
      {isSecret && (
        <button onClick={() => setRevealed(!revealed)} className="text-violet-400 hover:text-violet-600 flex-shrink-0">
          {revealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
        </button>
      )}
      <button onClick={handleCopy} className="text-violet-400 hover:text-violet-600 flex-shrink-0">
        {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
      </button>
    </div>
  );
};
