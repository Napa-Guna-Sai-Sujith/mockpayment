import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '../types';
import { generateId } from '../utils/helpers';

interface AuthStore {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, company?: string) => Promise<void>;
  logout: () => void;
  resetPassword: (email: string) => Promise<void>;
  updateUser: (data: Partial<User>) => void;
}

// Mock users database (in-memory)
let mockUsers: (User & { password: string })[] = [
  {
    id: 'user_demo123',
    name: 'Demo Developer',
    email: 'demo@paymock.dev',
    password: 'demo1234',
    company: 'Demo Corp',
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    plan: 'pro',
  },
];

const generateToken = (userId: string): string => {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(JSON.stringify({ sub: userId, iat: Date.now(), exp: Date.now() + 86400000 }));
  const signature = btoa(`${userId}_${Date.now()}`);
  return `${header}.${payload}.${signature}`;
};

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email: string, password: string) => {
        set({ isLoading: true });
        await new Promise((r) => setTimeout(r, 800));
        const user = mockUsers.find((u) => u.email === email && u.password === password);
        if (!user) {
          set({ isLoading: false });
          throw new Error('Invalid email or password');
        }
        const { password: _, ...userData } = user;
        const token = generateToken(userData.id);
        set({ user: userData, token, isAuthenticated: true, isLoading: false });
      },

      register: async (name: string, email: string, password: string, company?: string) => {
        set({ isLoading: true });
        await new Promise((r) => setTimeout(r, 1000));
        const existing = mockUsers.find((u) => u.email === email);
        if (existing) {
          set({ isLoading: false });
          throw new Error('Email already registered');
        }
        const newUser: User & { password: string } = {
          id: generateId('user'),
          name,
          email,
          password,
          company,
          createdAt: new Date().toISOString(),
          plan: 'free',
        };
        mockUsers.push(newUser);
        const { password: _, ...userData } = newUser;
        const token = generateToken(userData.id);
        set({ user: userData, token, isAuthenticated: true, isLoading: false });
      },

      logout: () => {
        set({ user: null, token: null, isAuthenticated: false });
      },

      resetPassword: async (email: string) => {
        set({ isLoading: true });
        await new Promise((r) => setTimeout(r, 1000));
        const user = mockUsers.find((u) => u.email === email);
        if (!user) {
          set({ isLoading: false });
          throw new Error('Email not found');
        }
        set({ isLoading: false });
      },

      updateUser: (data: Partial<User>) => {
        const { user } = get();
        if (user) {
          const updated = { ...user, ...data };
          set({ user: updated });
          const idx = mockUsers.findIndex((u) => u.id === user.id);
          if (idx !== -1) {
            mockUsers[idx] = { ...mockUsers[idx], ...data };
          }
        }
      },
    }),
    {
      name: 'paymock-auth',
      partialize: (state) => ({ user: state.user, token: state.token, isAuthenticated: state.isAuthenticated }),
    }
  )
);
