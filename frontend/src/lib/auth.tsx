import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { api, type User } from '@/lib/api';

const TOKEN_KEY = 'flowsync.token';

interface AuthContextValue {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, passwordConfirmation: string) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUserState] = useState<User | null>(null);

  const persist = useCallback((value: string | null) => {
    setToken(value);
    if (value) localStorage.setItem(TOKEN_KEY, value);
    else localStorage.removeItem(TOKEN_KEY);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const { user: u, token: t } = await api.login({ email, password });
      setUserState(u);
      persist(t);
    },
    [persist],
  );

  const signup = useCallback(
    async (email: string, password: string, passwordConfirmation: string) => {
      const { user: u, token: t } = await api.signup({
        fullName: null,
        email,
        password,
        passwordConfirmation,
      });
      setUserState(u);
      persist(t);
    },
    [persist],
  );

  const logout = useCallback(async () => {
    if (token) {
      // Ignoramos el error de red: la sesión local se limpia igual.
      await api.logout(token).catch(() => undefined);
    }
    setUserState(null);
    persist(null);
  }, [token, persist]);

  const value: AuthContextValue = {
    token,
    user,
    isAuthenticated: token !== null,
    login,
    signup,
    logout,
    setUser: setUserState,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return context;
}
