'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authClient } from '@/lib/auth-client';
import { apiFetch } from '@/lib/api';
import { UserProfile } from '@/types';

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  toggleWishlist: (listingId: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  refreshUser: async () => {},
  logout: async () => {},
  toggleWishlist: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const session = await authClient.getSession();
      if (!session?.data?.user) {
        setUser(null);
        return;
      }
      const res = await apiFetch<UserProfile>('/api/users/me');
      setUser(res.data);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const logout = useCallback(async () => {
    try {
      await authClient.signOut();
    } finally {
      setUser(null);
    }
  }, []);

  const toggleWishlist = useCallback(
    async (listingId: string) => {
      if (!user) return;
      const res = await apiFetch<{ wishlist: string[]; added: boolean }>(
        `/api/users/me/wishlist/${listingId}`,
        { method: 'POST' }
      );
      setUser((prev) => (prev ? { ...prev, wishlist: res.data.wishlist } : prev));
    },
    [user]
  );

  return (
    <AuthContext.Provider value={{ user, loading, refreshUser, logout, toggleWishlist }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
