import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { queryClient, asyncStoragePersister } from '@/lib/queryClient';
import ErrorBoundary from '@/components/ui/ErrorBoundary';

/**
 * Root Layout
 * Main app layout with providers and navigation
 */
export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <PersistQueryClientProvider
          client={queryClient}
          persistOptions={{ persister: asyncStoragePersister }}
        >
          <StatusBar style="auto" />
          <Stack
            screenOptions={{
              headerShown: false,
              animation: 'slide_from_right',
              gestureEnabled: true,
            }}
          >
            {/* Index Route */}
            <Stack.Screen
              name="index"
              options={{
                headerShown: false,
              }}
            />

            {/* Auth Routes - No AuthGuard needed */}
            <Stack.Screen
              name="(auth)"
              options={{
                headerShown: false,
              }}
            />

            {/* Protected Routes - Wrapped with AuthGuard */}
            <Stack.Screen
              name="(tabs)"
              options={{
                headerShown: false,
              }}
            />

            {/* Task Detail Routes - Protected */}
            <Stack.Screen
              name="tasks/[id]"
              options={{
                headerShown: true,
                title: 'Detalhes da Tarefa',
                presentation: 'modal',
              }}
            />
            <Stack.Screen
              name="tasks/create"
              options={{
                headerShown: true,
                title: 'Nova Tarefa',
                presentation: 'modal',
              }}
            />
          </Stack>
        </PersistQueryClientProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
