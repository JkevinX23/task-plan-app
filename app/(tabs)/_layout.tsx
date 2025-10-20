import React from 'react';
import { Tabs } from 'expo-router';
import { View } from 'react-native';
import { AnimatedView } from '@/components/ui';
import { Home, CheckSquare, Users, User } from 'lucide-react-native';
import { AuthGuard } from '@/components/AuthGuard';

/**
 * Tab Navigator Layout
 * Layout principal com 4 tabs: Home, Tarefas, Casa, Perfil
 * Wrapped with AuthGuard to protect all tab routes
 */
export default function TabLayout() {
  return (
    <AuthGuard>
      <View className="flex-1 bg-gray-50">
        <AnimatedView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: 'timing', duration: 300 }}
          className="flex-1"
        >
          <Tabs
            screenOptions={{
              headerShown: false,
              tabBarStyle: {
                backgroundColor: '#ffffff',
                borderTopWidth: 1,
                borderTopColor: '#e5e7eb',
                paddingBottom: 8,
                paddingTop: 8,
                height: 80,
              },
              tabBarActiveTintColor: '#3b82f6',
              tabBarInactiveTintColor: '#6b7280',
              tabBarLabelStyle: {
                fontSize: 12,
                fontWeight: '500',
                marginTop: 4,
              },
              tabBarIconStyle: {
                marginTop: 4,
              },
            }}
          >
            <Tabs.Screen
              name="index"
              options={{
                title: 'Home',
                tabBarIcon: ({ color, size }) => (
                  <Home size={size} color={color} />
                ),
              }}
            />
            <Tabs.Screen
              name="tasks"
              options={{
                title: 'Tarefas',
                tabBarIcon: ({ color, size }) => (
                  <CheckSquare size={size} color={color} />
                ),
              }}
            />
            <Tabs.Screen
              name="house"
              options={{
                title: 'Casa',
                tabBarIcon: ({ color, size }) => (
                  <Users size={size} color={color} />
                ),
              }}
            />
            <Tabs.Screen
              name="profile"
              options={{
                title: 'Perfil',
                tabBarIcon: ({ color, size }) => (
                  <User size={size} color={color} />
                ),
              }}
            />
          </Tabs>
        </AnimatedView>
      </View>
    </AuthGuard>
  );
}
