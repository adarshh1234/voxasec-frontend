'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import {
  apiFetch,
  getStoredToken,
  isBackendConfigured,
  setStoredToken,
  SOCKET_URL,
} from '@/lib/api';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'security_analyst' | 'developer' | 'viewer';
  organizationId: string;
  organizationName: string;
}

const DEMO_SESSION_KEY = 'voxasec_demo_session';

const DEMO_USER: AuthUser = {
  id: 'demo-user-01',
  name: 'Security Lead (Demo)',
  email: 'demo@voxasec.io',
  role: 'admin',
  organizationId: 'demo-org-01',
  organizationName: 'VoxaSec Demo Workspace',
};

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  socket: Socket | null;
  socketConnected: boolean;
  isDemoSession: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, organizationName: string) => Promise<void>;
  enterDemoMode: () => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [socketConnected, setSocketConnected] = useState(false);
  const [isDemoSession, setIsDemoSession] = useState(false);

  useEffect(() => {
    const token = getStoredToken();
    const demoActive =
      typeof window !== 'undefined' && localStorage.getItem(DEMO_SESSION_KEY) === 'true';

    if (!token) {
      if (demoActive || !isBackendConfigured()) {
        setUser(DEMO_USER);
        setIsDemoSession(true);
        if (typeof window !== 'undefined') {
          localStorage.setItem(DEMO_SESSION_KEY, 'true');
        }
      }
      setLoading(false);
      return;
    }

    if (!isBackendConfigured()) {
      setUser(DEMO_USER);
      setIsDemoSession(true);
      setLoading(false);
      return;
    }

    apiFetch<{ user: AuthUser }>('/auth/me')
      .then((res) => {
        setUser(res.user);
        setIsDemoSession(false);
      })
      .catch(() => {
        setStoredToken(null);
        if (demoActive) {
          setUser(DEMO_USER);
          setIsDemoSession(true);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!user || isDemoSession || !SOCKET_URL) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
        setSocketConnected(false);
      }
      return;
    }

    const token = getStoredToken();
    if (!token) return;

    const s = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    s.on('connect', () => setSocketConnected(true));
    s.on('disconnect', () => setSocketConnected(false));
    setSocket(s);

    return () => {
      s.disconnect();
    };
  }, [user?.id, isDemoSession]);

  const login = async (email: string, password: string) => {
    const res = await apiFetch<{ token: string; user: AuthUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (typeof window !== 'undefined') {
      localStorage.removeItem(DEMO_SESSION_KEY);
    }
    setIsDemoSession(false);
    setStoredToken(res.token);
    setUser(res.user);
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    organizationName: string
  ) => {
    const res = await apiFetch<{ token: string; user: AuthUser }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, organizationName }),
    });
    if (typeof window !== 'undefined') {
      localStorage.removeItem(DEMO_SESSION_KEY);
    }
    setIsDemoSession(false);
    setStoredToken(res.token);
    setUser(res.user);
  };

  const enterDemoMode = () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(DEMO_SESSION_KEY, 'true');
    }
    setStoredToken(null);
    setIsDemoSession(true);
    setUser(DEMO_USER);
  };

  const logout = () => {
    setStoredToken(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(DEMO_SESSION_KEY);
    }
    setIsDemoSession(false);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        socket,
        socketConnected,
        isDemoSession,
        login,
        register,
        enterDemoMode,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
