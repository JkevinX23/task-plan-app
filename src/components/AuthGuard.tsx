import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { router } from 'expo-router';
import { Spinner } from '@/components/ui';
import { useAuthStore } from '@/store/authStore';

interface AuthGuardProps {
  children: React.ReactNode;
}

/**
 * AuthGuard Component
 * Protects routes that require authentication
 * Checks for valid tokens and redirects to login if needed
 */
export const AuthGuard: React.FC<AuthGuardProps> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const { isAuthenticated: storeAuth, user } = useAuthStore();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        console.log('🔍 AuthGuard: Checking authentication...');
        console.log('🔍 AuthGuard: Store state:', {
          storeAuth,
          hasUser: !!user,
          hasTokens: !!useAuthStore.getState().tokens,
        });

        // Check if store has authentication data
        if (storeAuth && user && useAuthStore.getState().tokens) {
          console.log(
            '✅ AuthGuard: Store has complete auth data, user authenticated'
          );
          setIsAuthenticated(true);
        } else {
          console.log(
            '❌ AuthGuard: Incomplete auth data in store, need to login'
          );
          console.log('❌ AuthGuard: Details:', {
            storeAuth,
            hasUser: !!user,
            hasTokens: !!useAuthStore.getState().tokens,
          });
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.error('❌ AuthGuard: Auth check failed:', error);
        setIsAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, [storeAuth, user]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      // Redirect to login if not authenticated
      console.log('🚀 AuthGuard: Redirecting to login');
      router.replace('/(auth)/login');
    }
  }, [isLoading, isAuthenticated]);

  if (isLoading) {
    return (
      <View className="flex-1 bg-gray-50 items-center justify-center">
        <Spinner size="lg" />
        <Text className="text-gray-600 mt-4">Verificando autenticação...</Text>
      </View>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect to login
  }

  return <>{children}</>;
};

export default AuthGuard;
