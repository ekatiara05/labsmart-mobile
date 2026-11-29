import * as SecureStore from 'expo-secure-store';
import { isAxiosError } from 'axios';
import {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Platform } from 'react-native';

import { api, getAuthToken, setAuthToken, setUnauthorizedHandler, TOKEN_KEY } from '@/api/client';

export type UserRole = 'guru' | 'orang_tua' | 'admin';

export type User = {
  id: number;
  name: string;
  username: string;
  role: UserRole;
};

type AuthResponse = {
  token: string;
  user: User;
};

type AuthContextValue = {
  user: User | null;
  token: string | null;
  isRestoring: boolean;
  restoreError: string | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function saveToken(token: string) {
  if (Platform.OS !== 'web') {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
  }
}

async function readToken() {
  if (Platform.OS === 'web') {
    return getAuthToken();
  }
  return SecureStore.getItemAsync(TOKEN_KEY);
}

async function removeToken() {
  if (Platform.OS !== 'web') {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  }
}

function getErrorMessage(error: unknown) {
  if (isAxiosError(error) && error.response?.status === 401) {
    return null;
  }
  return 'Sesi tidak dapat dipulihkan. Periksa koneksi, lalu masuk kembali.';
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isRestoring, setIsRestoring] = useState(true);
  const [restoreError, setRestoreError] = useState<string | null>(null);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setToken(null);
      setUser(null);
    });

    return () => setUnauthorizedHandler(null);
  }, []);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      try {
        const savedToken = await readToken();
        if (!savedToken) {
          return;
        }

        setAuthToken(savedToken);
        const response = await api.get<User | { user: User }>('/me');
        const restoredUser = 'user' in response.data ? response.data.user : response.data;

        if (active) {
          setToken(savedToken);
          setUser(restoredUser);
        }
      } catch (error) {
        setAuthToken(null);
        if (active) {
          setRestoreError(getErrorMessage(error));
        }
      } finally {
        if (active) {
          setIsRestoring(false);
        }
      }
    }

    void restoreSession();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const response = await api.post<AuthResponse>('/login', { username, password });
    const { token: newToken, user: loggedInUser } = response.data;

    if (!['guru', 'orang_tua', 'admin'].includes(loggedInUser.role)) {
      throw new Error('Peran akun tidak dikenal. Hubungi administrator.');
    }

    await saveToken(newToken);
    setAuthToken(newToken);
    setToken(newToken);
    setUser(loggedInUser);
    setRestoreError(null);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/logout');
    } finally {
      setAuthToken(null);
      setToken(null);
      setUser(null);
      await removeToken();
    }
  }, []);

  const value = useMemo(
    () => ({ user, token, isRestoring, restoreError, login, logout }),
    [user, token, isRestoring, restoreError, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider.');
  }
  return context;
}
