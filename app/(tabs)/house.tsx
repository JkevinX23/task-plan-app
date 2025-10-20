import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Share,
} from 'react-native';
import { router } from 'expo-router';
import { AnimatedView } from '@/components/ui';
import {
  Users,
  Copy,
  Share as ShareIcon,
  UserPlus,
  Settings,
  Crown,
  Shield,
  User,
  Trash2,
  LogOut,
} from 'lucide-react-native';

import { Card, Button, Spinner, EmptyState } from '@/components/ui';
import { MemberAvatar } from '@/components/features';
import { useHouse as useHouseHooks } from '@/queries/useHouse';
import { useAuthStore } from '@/store/authStore';

export default function HouseScreen() {
  const { user } = useAuthStore();
  const {
    useHouse,
    useHouseMembers,
    useHouseStats,
    useRemoveUser,
    useLeaveHouse,
  } = useHouseHooks();

  // Get house ID from user
  const houseId = user?.houseId;

  const { data: house, isLoading: houseLoading } = useHouse(houseId || '');
  const { data: members, isLoading: membersLoading } = useHouseMembers(
    houseId || ''
  );
  const { data: stats } = useHouseStats(houseId || '');
  const removeUserMutation = useRemoveUser();
  const leaveHouseMutation = useLeaveHouse();

  const isOwner = user?.role === 'OWNER';
  const isAdmin = user?.role === 'ADMIN' || isOwner;

  const handleCopyInviteCode = async () => {
    if (!house?.inviteCode) return;

    try {
      await Share.share({
        message: `Código de convite para ${house.name}: ${house.inviteCode}`,
        title: 'Código de convite',
      });
    } catch (error) {
      console.error('Share error:', error);
    }
  };

  const handleRemoveMember = async (memberId: string, memberName: string) => {
    Alert.alert(
      'Remover membro',
      `Tem certeza que deseja remover ${memberName} da casa?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: async () => {
            try {
              await removeUserMutation.mutateAsync({
                houseId: houseId!,
                data: { userId: memberId },
              });
              Alert.alert('Sucesso', `${memberName} foi removido da casa`);
            } catch (error) {
              console.error('Remove member error:', error);
              Alert.alert('Erro', 'Falha ao remover membro. Tente novamente.');
            }
          },
        },
      ]
    );
  };

  const handleLeaveHouse = async () => {
    Alert.alert(
      'Sair da casa',
      'Tem certeza que deseja sair desta casa? Você perderá acesso a todas as tarefas.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: async () => {
            try {
              await leaveHouseMutation.mutateAsync(houseId!);
              Alert.alert('Sucesso', 'Você saiu da casa');
              router.replace('/(auth)/login');
            } catch (error) {
              console.error('Leave house error:', error);
              Alert.alert('Erro', 'Falha ao sair da casa. Tente novamente.');
            }
          },
        },
      ]
    );
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'OWNER':
        return <Crown size={16} />;
      case 'ADMIN':
        return <Shield size={16} />;
      default:
        return <User size={16} />;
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

  // Show loading only if we have a houseId and data is loading
  if (houseId && (houseLoading || membersLoading)) {
    return (
      <View className="flex-1 bg-gray-50 items-center justify-center">
        <Spinner size="lg" />
        <Text className="text-gray-600 mt-4">Carregando informações...</Text>
      </View>
    );
  }

  if (!house) {
    return (
      <View className="flex-1 bg-gray-50">
        <View className="bg-white px-6 pt-16 pb-4 shadow-sm">
          <Text className="text-2xl font-bold text-gray-900">Casa</Text>
        </View>
        <View className="flex-1 items-center justify-center px-6">
          <EmptyState
            icon={<Users size={64} />}
            title="Casa não encontrada"
            description="Não foi possível carregar as informações da casa."
          />
        </View>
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
        className="bg-white px-6 pt-16 pb-4 shadow-sm"
      >
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-2xl font-bold text-gray-900">Casa</Text>
          {isAdmin && (
            <TouchableOpacity
              onPress={() => router.push('/house/settings')}
              className="p-2"
              activeOpacity={0.7}
            >
              <Settings size={24} />
            </TouchableOpacity>
          )}
        </View>
      </AnimatedView>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* House Info */}
        <AnimatedView
          from={{ opacity: 0, translateY: 20 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 500, delay: 200 }}
          className="px-6 py-4"
        >
          <Card>
            <View className="flex-row items-center mb-4">
              <View className="w-12 h-12 bg-blue-100 rounded-full items-center justify-center mr-4">
                <Text className="text-blue-600 font-bold text-xl">
                  {house.name.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View className="flex-1">
                <Text className="text-xl font-bold text-gray-900">
                  {house.name}
                </Text>
                {house.description && (
                  <Text className="text-gray-600 mt-1">
                    {house.description}
                  </Text>
                )}
              </View>
            </View>

            {/* Invite Code */}
            <View className="bg-gray-50 p-3 rounded-lg">
              <Text className="text-sm font-medium text-gray-700 mb-2">
                Código de convite
              </Text>
              <View className="flex-row items-center justify-between">
                <Text className="text-lg font-mono text-gray-900">
                  {house.inviteCode}
                </Text>
                <TouchableOpacity
                  onPress={handleCopyInviteCode}
                  className="flex-row items-center bg-blue-600 px-3 py-2 rounded-lg"
                  activeOpacity={0.8}
                >
                  <Copy size={16} />
                  <Text className="text-white font-medium text-sm">Copiar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Card>
        </AnimatedView>

        {/* Stats */}
        {stats && (
          <AnimatedView
            from={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: 'timing', duration: 500, delay: 300 }}
            className="px-6 py-4"
          >
            <Card>
              <Text className="text-lg font-semibold text-gray-900 mb-4">
                Estatísticas
              </Text>
              <View className="flex-row flex-wrap -mx-2">
                <View className="w-1/2 px-2 mb-3">
                  <View className="bg-blue-50 p-3 rounded-lg">
                    <Text className="text-2xl font-bold text-blue-900">
                      {stats.totalTasks}
                    </Text>
                    <Text className="text-blue-700 text-sm">
                      Total de tarefas
                    </Text>
                  </View>
                </View>
                <View className="w-1/2 px-2 mb-3">
                  <View className="bg-green-50 p-3 rounded-lg">
                    <Text className="text-2xl font-bold text-green-900">
                      {stats.completedTasks}
                    </Text>
                    <Text className="text-green-700 text-sm">Concluídas</Text>
                  </View>
                </View>
                <View className="w-1/2 px-2 mb-3">
                  <View className="bg-yellow-50 p-3 rounded-lg">
                    <Text className="text-2xl font-bold text-yellow-900">
                      {stats.pendingTasks}
                    </Text>
                    <Text className="text-yellow-700 text-sm">Pendentes</Text>
                  </View>
                </View>
                <View className="w-1/2 px-2 mb-3">
                  <View className="bg-red-50 p-3 rounded-lg">
                    <Text className="text-2xl font-bold text-red-900">
                      {stats.overdueTasks}
                    </Text>
                    <Text className="text-red-700 text-sm">Atrasadas</Text>
                  </View>
                </View>
              </View>
            </Card>
          </AnimatedView>
        )}

        {/* Members */}
        <AnimatedView
          from={{ opacity: 0, translateY: 20 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 500, delay: 400 }}
          className="px-6 py-4"
        >
          <Card>
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-semibold text-gray-900">
                Membros ({members?.length || 0})
              </Text>
              {isAdmin && (
                <TouchableOpacity
                  onPress={() => router.push('/house/invite')}
                  className="flex-row items-center bg-blue-600 px-3 py-2 rounded-lg"
                  activeOpacity={0.8}
                >
                  <UserPlus size={16} />
                  <Text className="text-white font-medium text-sm">
                    Convidar
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {members && members.length > 0 ? (
              <View className="space-y-3">
                {members.map((member: any) => (
                  <View
                    key={member.id}
                    className="flex-row items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <View className="flex-row items-center flex-1">
                      <MemberAvatar
                        user={member}
                        size="md"
                        showName={true}
                        isCurrentUser={member.id === user?.id}
                      />
                      <View className="ml-3">
                        <Text className="text-gray-900 font-medium">
                          {member.name}
                        </Text>
                        <View className="flex-row items-center">
                          {getRoleIcon(member.role)}
                          <Text className="text-gray-600 text-sm ml-1">
                            {getRoleText(member.role)}
                          </Text>
                        </View>
                      </View>
                    </View>
                    {isAdmin && member.id !== user?.id && (
                      <TouchableOpacity
                        onPress={() =>
                          handleRemoveMember(member.id, member.name)
                        }
                        className="p-2"
                        activeOpacity={0.7}
                      >
                        <Trash2 size={16} />
                      </TouchableOpacity>
                    )}
                  </View>
                ))}
              </View>
            ) : (
              <View className="py-8">
                <Text className="text-gray-500 text-center">
                  Nenhum membro encontrado
                </Text>
              </View>
            )}
          </Card>
        </AnimatedView>

        {/* Actions */}
        <AnimatedView
          from={{ opacity: 0, translateY: 20 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 500, delay: 500 }}
          className="px-6 py-4"
        >
          <Card>
            <Text className="text-lg font-semibold text-gray-900 mb-4">
              Ações
            </Text>
            <View className="space-y-3">
              <Button
                title="Compartilhar código de convite"
                onPress={handleCopyInviteCode}
                variant="outline"
                size="lg"
                icon={<ShareIcon size={20} />}
                fullWidth
              />

              <Button
                title="Sair da casa"
                onPress={handleLeaveHouse}
                variant="danger"
                size="lg"
                icon={<LogOut size={20} />}
                fullWidth
              />
            </View>
          </Card>
        </AnimatedView>
      </ScrollView>
    </View>
  );
}
