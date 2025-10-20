import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { router } from 'expo-router';
import { Spinner } from '@/components/ui';
import { useAuthStore } from '@/store/authStore';
import { StorageService } from '@/services/storage';

/**
 * Index Screen
 * Initial screen that checks authentication and redirects accordingly
 */
export default function IndexScreen() {
  const [isLoading, setIsLoading] = useState(true);
  const { isAuthenticated: storeAuth, user, setUser } = useAuthStore();

  useEffect(() => {
    const checkAuthAndRedirect = async () => {
      try {
        // Check if we have tokens in storage
        const accessToken = await StorageService.getItem('access_token');
        const refreshToken = await StorageService.getItem('refresh_token');

        if (accessToken && refreshToken) {
          // Check if store has user data
          if (storeAuth && user) {
            // User is authenticated, redirect to tabs
            router.replace('/(tabs)');
          } else {
            // Try to get user data from storage
            const userData = await StorageService.getItem('user_data');
            if (userData) {
              // Restore user data to store
              setUser(JSON.parse(userData));
              router.replace('/(tabs)');
            } else {
              // No user data, redirect to login
              router.replace('/(auth)/login');
            }
          }
        } else {
          // No tokens, redirect to login
          router.replace('/(auth)/login');
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        // On error, redirect to login
        router.replace('/(auth)/login');
      } finally {
        setIsLoading(false);
      }
    };

    checkAuthAndRedirect();
  }, [storeAuth, user, setUser]);

  if (isLoading) {
    return (
      <View className="flex-1 bg-white items-center justify-center">
        <Spinner size="lg" />
        <Text className="text-gray-600 mt-4">Carregando...</Text>
      </View>
    );
  }

  // This should not be visible as we redirect before setting isLoading to false
  return (
    <View className="flex-1 bg-white items-center justify-center">
      <Spinner size="lg" />
    </View>
  );
}
