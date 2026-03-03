// apps/shared/contexts/AuthContext.tsx
'use client';
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

interface User {
  email?: string;
  name?: string;
  image?: string;
  role?: string;
}

interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  accessToken: string | null;
  refreshToken: string | null;
  user: User | null;
  logout: () => void;
  login: (redirectTo?: string) => void;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

const TOKEN_KEYS = {
  ACCESS: 'appAccessToken',
  REFRESH: 'appRefreshToken',
  EXPIRES: 'appAccessTokenExpires',
  USER: 'appUser',
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing tokens in localStorage
    const loadTokens = () => {
      try {
        const token = localStorage.getItem(TOKEN_KEYS.ACCESS);
        const refresh = localStorage.getItem(TOKEN_KEYS.REFRESH);
        const expires = localStorage.getItem(TOKEN_KEYS.EXPIRES);
        const userData = localStorage.getItem(TOKEN_KEYS.USER);

        // Check if token is still valid
        if (token && expires) {
          const expiresAt = parseInt(expires, 10);
          if (Date.now() < expiresAt) {
            setAccessToken(token);
            setRefreshToken(refresh);
            if (userData) {
              setUser(JSON.parse(userData));
            }
          } else {
            // Token expired, clear storage
            clearTokens();
          }
        }
      } catch (error) {
        console.error('Error loading auth tokens:', error);
        clearTokens();
      } finally {
        setIsLoading(false);
      }
    };

    loadTokens();
  }, []);

  useEffect(() => {
    // Capture tokens from URL (after redirect from auth app)
    const captureTokensFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const urlToken = params.get('authToken');
      const urlExpires = params.get('authExpires');
      const urlRefresh = params.get('authRefresh');

      if (urlToken) {
        // Store tokens
        localStorage.setItem(TOKEN_KEYS.ACCESS, urlToken);
        if (urlExpires) {
          localStorage.setItem(TOKEN_KEYS.EXPIRES, urlExpires);
        }
        if (urlRefresh) {
          localStorage.setItem(TOKEN_KEYS.REFRESH, urlRefresh);
        }

        setAccessToken(urlToken);
        setRefreshToken(urlRefresh);

        // Decode JWT to get user info (basic decoding, tokens should contain user data)
        try {
          const payload = JSON.parse(atob(urlToken.split('.')[1]));
          const userData = {
            email: payload.email,
            name: payload.name,
            image: payload.picture,
            role: payload.role,
          };
          setUser(userData);
          localStorage.setItem(TOKEN_KEYS.USER, JSON.stringify(userData));
        } catch (e) {
          console.error('Failed to decode token:', e);
        }

        // Clean URL (remove tokens from visible URL for security)
        const cleanUrl = new URL(window.location.href);
        cleanUrl.searchParams.delete('authToken');
        cleanUrl.searchParams.delete('authExpires');
        cleanUrl.searchParams.delete('authRefresh');
        window.history.replaceState({}, '', cleanUrl.toString());
      }
    };

    captureTokensFromUrl();
  }, []);

  const clearTokens = () => {
    localStorage.removeItem(TOKEN_KEYS.ACCESS);
    localStorage.removeItem(TOKEN_KEYS.REFRESH);
    localStorage.removeItem(TOKEN_KEYS.EXPIRES);
    localStorage.removeItem(TOKEN_KEYS.USER);
    setAccessToken(null);
    setRefreshToken(null);
    setUser(null);
  };

  const logout = () => {
    clearTokens();
    const authUrl = process.env.NEXT_PUBLIC_AUTH_URL || 'http://localhost:3000';
    window.location.href = `${authUrl}/api/auth/signout?callbackUrl=${encodeURIComponent(window.location.origin)}`;
  };

  const login = (redirectTo?: string) => {
    const authUrl = process.env.NEXT_PUBLIC_AUTH_URL || 'http://localhost:3000';
    const callback = redirectTo || window.location.href;
    window.location.href = `${authUrl}/auth/signin?callbackUrl=${encodeURIComponent(callback)}`;
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: !!accessToken,
        isLoading,
        accessToken,
        refreshToken,
        user,
        logout,
        login,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
