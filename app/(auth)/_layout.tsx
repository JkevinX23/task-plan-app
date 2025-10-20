import React from 'react';
import { Stack } from 'expo-router';
import { View } from 'react-native';
import { AnimatedView } from '@/components/ui';

/**
 * Auth Layout
 * Layout para rotas de autenticação (login, register, join-house)
 */
export default function AuthLayout() {
  return (
    <View className="flex-1 bg-gray-50">
      <AnimatedView
        from={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ type: 'timing', duration: 300 }}
        className="flex-1"
      >
        <Stack
          screenOptions={{
            headerShown: false,
            animation: 'slide_from_right',
            gestureEnabled: true,
          }}
        >
          <Stack.Screen name="login" />
          <Stack.Screen name="register" />
          <Stack.Screen name="join-house" />
        </Stack>
      </AnimatedView>
    </View>
  );
}
