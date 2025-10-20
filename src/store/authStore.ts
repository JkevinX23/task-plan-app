import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { StorageService } from '@/services/storage';
import type { User, AuthTokens } from '@/models/schemas';

interface AuthState {
  // State
  user: User | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  // Actions
  setUser: (user: User | null) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  setTokensObject: (tokens: AuthTokens) => void;
  clearAuth: () => void;
  setLoading: (loading: boolean) => void;
}

/**
 * Authentication store using Zustand
 * Manages user authentication state and tokens
 */
export const useAuthStore = create<AuthState>()(
  persist(
    set => ({
      // Initial state
      user: null,
      tokens: null,
      isAuthenticated: false,
      isLoading: false,

      // Actions
      setUser: (user: User | null) => {
        console.log('👤 AuthStore: Setting user:', !!user);
        set({ user, isAuthenticated: !!user });
      },

      setTokens: (accessToken: string, refreshToken: string) => {
        console.log('🔑 AuthStore: Setting tokens');
        const tokens = { accessToken, refreshToken };
        set({ tokens });
      },

      setTokensObject: (tokens: AuthTokens) => {
        console.log('🔑 AuthStore: Setting tokens object');
        set({ tokens });
        // Also save to secure storage
        StorageService.saveTokens(tokens).catch(error => {
          console.error('❌ AuthStore: Error saving tokens to storage:', error);
        });
      },

      clearAuth: () => {
        console.log('🗑️ AuthStore: Clearing auth state');
        set({
          user: null,
          tokens: null,
          isAuthenticated: false,
          isLoading: false,
        });
        // Also clear secure storage
        StorageService.clearAll().catch(error => {
          console.error('❌ AuthStore: Error clearing storage:', error);
        });
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },
    }),
    {
      name: 'auth-storage',
      storage: {
        getItem: async (name: string) => {
          try {
            console.log('📥 Zustand: Getting auth storage:', name);
            const value = await StorageService.getItem(name);
            console.log('📥 Zustand: Retrieved value:', !!value);
            return value ? JSON.parse(value) : null;
          } catch (error) {
            console.error('❌ Zustand: Error getting auth storage:', error);
            return null;
          }
        },
        setItem: async (name: string, value: any) => {
          try {
            console.log('💾 Zustand: Setting auth storage:', name, !!value);
            await StorageService.setItem(name, JSON.stringify(value));
            console.log('✅ Zustand: Auth storage saved successfully');
          } catch (error) {
            console.error('❌ Zustand: Error setting auth storage:', error);
          }
        },
        removeItem: async (name: string) => {
          try {
            console.log('🗑️ Zustand: Removing auth storage:', name);
            await StorageService.removeItem(name);
          } catch (error) {
            console.error('❌ Zustand: Error removing auth storage:', error);
          }
        },
      },
      partialize: state => ({
        user: state.user,
        tokens: state.tokens,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
