import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { authenticate, registerUser, restoreSession } from '../services/authService';
import { secureSessionStore, type SessionStore } from '../services/sessionStore';
import type { UserRepository } from '../services/userRepository';
import type { AuthUser, LoginCredentials, NewUser } from '../types/auth';

type AuthContextValue = {
  currentUser: AuthUser | null;
  /** true mientras se revisa si hay una sesión guardada al abrir la app. */
  restoring: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: NewUser) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

type AuthProviderProps = {
  children: ReactNode;
  userRepository: UserRepository;
  sessionStore?: SessionStore;
};

export function AuthProvider({
  children,
  userRepository,
  sessionStore = secureSessionStore,
}: AuthProviderProps) {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [restoring, setRestoring] = useState<boolean>(true);

  // Al abrir la app, intenta recuperar la sesión guardada.
  useEffect(() => {
    let active = true;
    restoreSession(userRepository, sessionStore)
      .then((user) => active && setCurrentUser(user))
      .catch(() => undefined)
      .finally(() => active && setRestoring(false));
    return () => {
      active = false;
    };
  }, [userRepository, sessionStore]);

  const login = useCallback(
    async (credentials: LoginCredentials) => {
      const user = await authenticate(userRepository, credentials);
      await sessionStore.save(user.id);
      setCurrentUser(user);
    },
    [userRepository, sessionStore],
  );

  const register = useCallback(
    async (data: NewUser) => {
      const user = await registerUser(userRepository, data);
      await sessionStore.save(user.id);
      setCurrentUser(user);
    },
    [userRepository, sessionStore],
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
    void sessionStore.clear();
  }, [sessionStore]);

  const value = useMemo(
    () => ({ currentUser, restoring, login, register, logout }),
    [currentUser, restoring, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider.');
  return ctx;
}
