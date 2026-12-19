import { create } from 'zustand';
import type { AuthSession, LoginCredentials, User } from '../types/auth';

const AUTH_STORAGE_KEY = 'recipe_vault_auth_session';
const SIMULATED_AUTH_DELAY_MS = 300;

interface DemoAccount {
  user: User;
  password: string;
}

const DEMO_ACCOUNTS: readonly DemoAccount[] = [
  {
    user: {
      id: 'usr-admin-01',
      email: 'admin@recipevault.local',
      name: 'Vault Admin',
      role: 'admin',
    },
    password: 'Password123!',
  },
  {
    user: {
      id: 'usr-chef-01',
      email: 'chef@recipevault.local',
      name: 'Head Chef',
      role: 'chef',
    },
    password: 'Password123!',
  },
];

function isValidUser(value: unknown): value is User {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.email === 'string' &&
    typeof candidate.name === 'string' &&
    (candidate.role === 'admin' || candidate.role === 'chef')
  );
}

function loadPersistedSession(): AuthSession | null {
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      return null;
    }
    const candidate = parsed as Record<string, unknown>;
    if (typeof candidate.token !== 'string' || !candidate.token.trim()) {
      return null;
    }
    if (!isValidUser(candidate.user)) {
      return null;
    }
    return { token: candidate.token, user: candidate.user };
  } catch {
    return null;
  }
}

function persistSession(session: AuthSession): void {
  try {
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
  } catch {
    return;
  }
}

function clearPersistedSession(): void {
  try {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    return;
  }
}

function createSimulatedToken(user: User): string {
  const header = btoa(JSON.stringify({ alg: 'none', typ: 'JWT' }));
  const payload = btoa(
    JSON.stringify({
      sub: user.id,
      email: user.email,
      role: user.role,
      iat: Math.floor(Date.now() / 1000),
    })
  );
  return `${header}.${payload}.demo-signature`;
}

interface AuthStore {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAuthenticating: boolean;
  error: string | null;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

const initialSession =
  typeof window !== 'undefined' ? loadPersistedSession() : null;

export const useAuthStore = create<AuthStore>((set) => ({
  user: initialSession?.user ?? null,
  token: initialSession?.token ?? null,
  isAuthenticated: initialSession !== null,
  isAuthenticating: false,
  error: null,

  login: async (credentials) => {
    set({ isAuthenticating: true, error: null });

    await new Promise((resolve) => {
      setTimeout(resolve, SIMULATED_AUTH_DELAY_MS);
    });

    const normalizedEmail = credentials.email.trim().toLowerCase();
    const match = DEMO_ACCOUNTS.find(
      (account) =>
        account.user.email.toLowerCase() === normalizedEmail &&
        account.password === credentials.password
    );

    if (!match) {
      const message =
        'Invalid email or password. Use one of the demo accounts listed below.';
      set({ isAuthenticating: false, error: message });
      throw new Error(message);
    }

    const session: AuthSession = {
      token: createSimulatedToken(match.user),
      user: match.user,
    };

    persistSession(session);
    set({
      user: session.user,
      token: session.token,
      isAuthenticated: true,
      isAuthenticating: false,
      error: null,
    });
  },

  logout: () => {
    clearPersistedSession();
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      isAuthenticating: false,
      error: null,
    });
  },

  clearError: () => set({ error: null }),
}));
