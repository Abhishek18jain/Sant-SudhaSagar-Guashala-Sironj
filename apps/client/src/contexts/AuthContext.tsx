import { createContext, useContext, type ReactNode } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AdminDTO, LoginInput } from '@jeevdaya/shared';
import { api } from '../services/api';

interface AuthContextValue {
  admin: AdminDTO | null;
  isLoading: boolean;
  login: (input: LoginInput) => Promise<AdminDTO>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      try {
        return await api.getMe();
      } catch {
        return null;
      }
    },
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const loginMutation = useMutation({
    mutationFn: api.login,
    onSuccess: (admin) => {
      qc.setQueryData(['auth', 'me'], admin);
    },
  });

  const logoutMutation = useMutation({
    mutationFn: api.logout,
    onSuccess: () => {
      qc.setQueryData(['auth', 'me'], null);
      void qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  return (
    <AuthContext.Provider
      value={{
        admin: data ?? null,
        isLoading,
        login: (input) => loginMutation.mutateAsync(input),
        logout: async () => {
          await logoutMutation.mutateAsync();
        },
        refresh: async () => {
          await qc.invalidateQueries({ queryKey: ['auth', 'me'] });
        },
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
