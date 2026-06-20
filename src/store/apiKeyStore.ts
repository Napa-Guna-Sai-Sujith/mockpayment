import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ApiKey } from '../types';
import { generateApiKey, generateId } from '../utils/helpers';

interface ApiKeyStore {
  keys: ApiKey[];
  mode: 'test' | 'live';
  generateKeys: (name: string) => ApiKey;
  revokeKey: (id: string) => void;
  regenerateKey: (id: string) => ApiKey;
  toggleMode: () => void;
  setMode: (mode: 'test' | 'live') => void;
  updateLastUsed: (id: string) => void;
}

const createDefaultKeys = (): ApiKey => ({
  id: generateId('key'),
  name: 'Default Key',
  publishableKey: generateApiKey('pk', 'test'),
  secretKey: generateApiKey('sk', 'test'),
  mode: 'test',
  createdAt: new Date().toISOString(),
  lastUsed: new Date(Date.now() - 3600000).toISOString(),
  isActive: true,
});

export const useApiKeyStore = create<ApiKeyStore>()(
  persist(
    (set, get) => ({
      keys: [createDefaultKeys()],
      mode: 'test',

      generateKeys: (name: string): ApiKey => {
        const { mode } = get();
        const newKey: ApiKey = {
          id: generateId('key'),
          name,
          publishableKey: generateApiKey('pk', mode),
          secretKey: generateApiKey('sk', mode),
          mode,
          createdAt: new Date().toISOString(),
          isActive: true,
        };
        set((state) => ({ keys: [...state.keys, newKey] }));
        return newKey;
      },

      revokeKey: (id: string) => {
        set((state) => ({
          keys: state.keys.map((k) => (k.id === id ? { ...k, isActive: false } : k)),
        }));
      },

      regenerateKey: (id: string): ApiKey => {
        const { keys } = get();
        const existing = keys.find((k) => k.id === id);
        if (!existing) throw new Error('Key not found');

        const updated: ApiKey = {
          ...existing,
          publishableKey: generateApiKey('pk', existing.mode),
          secretKey: generateApiKey('sk', existing.mode),
          createdAt: new Date().toISOString(),
          lastUsed: undefined,
        };

        set((state) => ({
          keys: state.keys.map((k) => (k.id === id ? updated : k)),
        }));
        return updated;
      },

      toggleMode: () => {
        set((state) => ({ mode: state.mode === 'test' ? 'live' : 'test' }));
      },

      setMode: (mode: 'test' | 'live') => {
        set({ mode });
      },

      updateLastUsed: (id: string) => {
        set((state) => ({
          keys: state.keys.map((k) =>
            k.id === id ? { ...k, lastUsed: new Date().toISOString() } : k
          ),
        }));
      },
    }),
    {
      name: 'paymock-api-keys',
    }
  )
);
