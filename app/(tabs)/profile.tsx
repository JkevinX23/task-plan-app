import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { router } from 'expo-router';
import { AnimatedView } from '@/components/ui';
import {
  User,
  LogOut,
  Edit,
  Bell,
  Shield,
  Crown,
  Calendar,
  BarChart3,
  Settings,
} from 'lucide-react-native';

import { Card, Button, Spinner } from '@/components/ui';
import { useProfile } from '@/queries/useProfile';
import { useAuth } from '@/queries/useAuth';
import { useAuthStore } from '@/store/authStore';

export default function ProfileScreen() {
  const { user } = useAuthStore();
  const { useLogout } = useAuth();
  const logoutMutation = useLogout();

  const profileHooks = useProfile();
  const { data: profile, isLoading: profileLoading } =
    profileHooks.useUserProfile();
  const { data: stats } = profileHooks.useUserStats();

  const handleLogout = () => {
    Alert.alert('Sair da conta', 'Tem certeza que deseja sair?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: () => {
          logoutMutation.mutate();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  const handleEditProfile = () => {
    router.push('/profile/edit');
  };

  const handleNotificationSettings = () => {
    router.push('/profile/notifications');
  };

  const handleThemeToggle = () => {
    Alert.alert(
      'Em desenvolvimento',
      'Funcionalidade de tema será implementada em breve'
    );
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'OWNER':
        return <Crown size={20} className="text-yellow-600" />;
      case 'ADMIN':
        return <Shield size={20} className="text-blue-600" />;
      default:
        return <User size={20} className="text-gray-600" />;
    }
  };

  const getRoleText = (role: string) => {
    switch (role) {
      case 'OWNER':
        return 'Proprietário';
      case 'ADMIN':
        return 'Administrador';
      default:
        return 'Membro';
    }
  };

  if (profileLoading) {
    return (
      <View className="flex-1 bg-gray-50 items-center justify-center">
        <Spinner size="lg" />
        <Text className="text-gray-600 mt-4">Carregando perfil...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <AnimatedView
        from={{ opacity: 0, translateY: -20 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: 'timing', duration: 500 }}
        className="bg-white px-6 pt-16 pb-6 shadow-sm"
      >
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-2xl font-bold text-gray-900">Perfil</Text>
            <Text className="text-gray-600 mt-1">Suas informações</Text>
          </View>
          <TouchableOpacity
            onPress={handleLogout}
            className="p-2"
            activeOpacity={0.7}
          >
            <LogOut size={24} className="text-gray-600" />
          </TouchableOpacity>
        </View>
      </AnimatedView>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Profile Info */}
        <AnimatedView
          from={{ opacity: 0, translateY: 20 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 500, delay: 200 }}
          className="px-6 py-4"
        >
          <Card padding="md">
            <View className="flex-row items-center mb-4">
              <TouchableOpacity
                onPress={() => router.push('/profile/avatar')}
                className="w-16 h-16 bg-blue-100 rounded-full items-center justify-center mr-4"
                activeOpacity={0.7}
              >
                {profile?.pictureUrl ? (
                  <Text className="text-blue-600 font-bold text-2xl">
                    {profile.name.charAt(0).toUpperCase()}
                  </Text>
                ) : (
                  <Text className="text-blue-600 font-bold text-2xl">
                    {user?.name?.charAt(0)?.toUpperCase()}
                  </Text>
                )}
              </TouchableOpacity>
              <View className="flex-1">
                <Text className="text-xl font-bold text-gray-900">
                  {profile?.name || user?.name}
                </Text>
                <Text className="text-gray-600 mb-1">
                  {profile?.email || user?.email}
                </Text>
                <View className="flex-row items-center">
                  {getRoleIcon(user?.role || 'MEMBER')}
                  <Text className="text-gray-600 text-sm ml-1">
                    {getRoleText(user?.role || 'MEMBER')}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={handleEditProfile}
                className="p-2"
                activeOpacity={0.7}
              >
                <Edit size={20} className="text-gray-600" />
              </TouchableOpacity>
            </View>

            {profile?.bio && (
              <Text className="text-gray-700 text-sm leading-5">
                {profile.bio}
              </Text>
            )}
          </Card>
        </AnimatedView>

        {/* Personal Stats */}
        {stats && (
          <AnimatedView
            from={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: 'timing', duration: 500, delay: 300 }}
            className="px-6 py-4"
          >
            <Card padding="md">
              <Text className="text-lg font-semibold text-gray-900 mb-4">
                Estatísticas Pessoais
              </Text>
              <View className="flex-row flex-wrap -mx-2">
                <View className="w-1/2 px-2 mb-3">
                  <View className="bg-green-50 p-3 rounded-lg">
                    <Text className="text-2xl font-bold text-green-900">
                      {stats.totalTasksCompleted}
                    </Text>
                    <Text className="text-green-700 text-sm">
                      Tarefas concluídas
                    </Text>
                  </View>
                </View>
                <View className="w-1/2 px-2 mb-3">
                  <View className="bg-blue-50 p-3 rounded-lg">
                    <Text className="text-2xl font-bold text-blue-900">
                      {stats.currentStreak}
                    </Text>
                    <Text className="text-blue-700 text-sm">
                      Sequência atual
                    </Text>
                  </View>
                </View>
                <View className="w-1/2 px-2 mb-3">
                  <View className="bg-purple-50 p-3 rounded-lg">
                    <Text className="text-2xl font-bold text-purple-900">
                      {stats.longestStreak}
                    </Text>
                    <Text className="text-purple-700 text-sm">
                      Maior sequência
                    </Text>
                  </View>
                </View>
                <View className="w-1/2 px-2 mb-3">
                  <View className="bg-orange-50 p-3 rounded-lg">
                    <Text className="text-2xl font-bold text-orange-900">
                      {stats.tasksCompletedThisWeek}
                    </Text>
                    <Text className="text-orange-700 text-sm">Esta semana</Text>
                  </View>
                </View>
              </View>
            </Card>
          </AnimatedView>
        )}

        {/* Settings */}
        <AnimatedView
          from={{ opacity: 0, translateY: 20 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 500, delay: 400 }}
          className="px-6 py-4"
        >
          <Card padding="md">
            <Text className="text-lg font-semibold text-gray-900 mb-4">
              Configurações
            </Text>
            <View className="space-y-4">
              {/* Notifications */}
              <TouchableOpacity
                onPress={handleNotificationSettings}
                className="flex-row items-center justify-between p-3 bg-gray-50 rounded-lg"
                activeOpacity={0.7}
              >
                <View className="flex-row items-center">
                  <Bell size={20} className="text-gray-600 mr-3" />
                  <View>
                    <Text className="text-gray-900 font-medium">
                      Notificações
                    </Text>
                    <Text className="text-gray-600 text-sm">
                      Gerenciar preferências
                    </Text>
                  </View>
                </View>
                <Text className="text-gray-400">›</Text>
              </TouchableOpacity>

              {/* Theme */}
              <TouchableOpacity
                onPress={handleThemeToggle}
                className="flex-row items-center justify-between p-3 bg-gray-50 rounded-lg"
                activeOpacity={0.7}
              >
                <View className="flex-row items-center">
                  <Settings size={20} className="text-gray-600 mr-3" />
                  <View>
                    <Text className="text-gray-900 font-medium">Tema</Text>
                    <Text className="text-gray-600 text-sm">
                      Claro (padrão)
                    </Text>
                  </View>
                </View>
                <Text className="text-gray-400">›</Text>
              </TouchableOpacity>

              {/* Timezone */}
              <TouchableOpacity
                onPress={() => router.push('/profile/timezone')}
                className="flex-row items-center justify-between p-3 bg-gray-50 rounded-lg"
                activeOpacity={0.7}
              >
                <View className="flex-row items-center">
                  <Calendar size={20} className="text-gray-600 mr-3" />
                  <View>
                    <Text className="text-gray-900 font-medium">
                      Fuso horário
                    </Text>
                    <Text className="text-gray-600 text-sm">
                      {profile?.timezone || 'America/Sao_Paulo'}
                    </Text>
                  </View>
                </View>
                <Text className="text-gray-400">›</Text>
              </TouchableOpacity>
            </View>
          </Card>
        </AnimatedView>

        {/* Actions */}
        <AnimatedView
          from={{ opacity: 0, translateY: 20 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 500, delay: 500 }}
          className="px-6 py-4"
        >
          <Card padding="md">
            <Text className="text-lg font-semibold text-gray-900 mb-4">
              Ações
            </Text>
            <View className="space-y-3">
              <Button
                onPress={handleEditProfile}
                variant="outline"
                size="lg"
                title="Editar perfil"
                icon={<Edit size={20} className="text-gray-600" />}
                fullWidth
              />

              <Button
                onPress={() => router.push('/profile/export')}
                variant="outline"
                size="lg"
                title="Exportar dados"
                icon={<BarChart3 size={20} className="text-gray-600" />}
                fullWidth
              />

              <Button
                onPress={handleLogout}
                variant="danger"
                size="lg"
                title="Sair da conta"
                icon={<LogOut size={20} className="text-white" />}
                fullWidth
              />
            </View>
          </Card>
        </AnimatedView>
      </ScrollView>
    </View>
  );
}
