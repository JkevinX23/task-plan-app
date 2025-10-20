import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Save, LogOut } from 'lucide-react-native';
import { useHouse } from '@/queries/useHouse';
import { useAuthStore } from '@/store/authStore';

export default function HouseSettingsScreen() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const houseHooks = useHouse();

  const { data: house } = houseHooks.useHouse(user?.houseId || '');
  const updateHouseMutation = houseHooks.useUpdateHouse();
  const leaveHouseMutation = houseHooks.useLeaveHouse();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Update form when house data loads
  useEffect(() => {
    if (house) {
      setFormData({
        name: house.name || '',
        description: house.description || '',
      });
    }
  }, [house]);

  const handleSubmit = async () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Nome da casa é obrigatório';
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      try {
        if (house?.id) {
          await updateHouseMutation.mutateAsync({
            houseId: house.id,
            data: {
              name: formData.name,
              description: formData.description || undefined,
            },
          });
        }

        queryClient.invalidateQueries({ queryKey: ['house'] });
        Alert.alert('Sucesso', 'Configurações da casa atualizadas!');
        router.back();
      } catch (error: any) {
        console.error('Error updating house:', error);
        Alert.alert('Erro', 'Falha ao atualizar configurações da casa');
      }
    }
  };

  const handleLeaveHouse = () => {
    Alert.alert(
      'Sair da Casa',
      'Tem certeza que deseja sair desta casa? Você perderá acesso a todas as tarefas.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: async () => {
            try {
              if (house?.id) {
                await leaveHouseMutation.mutateAsync(house.id);
              }
              queryClient.clear();
              Alert.alert('Sucesso', 'Você saiu da casa');
              router.replace('/(auth)/login');
            } catch (error) {
              console.error('Error leaving house:', error);
              Alert.alert('Erro', 'Falha ao sair da casa');
            }
          },
        },
      ]
    );
  };

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white px-6 pt-16 pb-4 shadow-sm">
        <View className="flex-row items-center justify-between">
          <TouchableOpacity
            onPress={() => router.back()}
            className="flex-row items-center"
          >
            <ArrowLeft size={24} className="text-gray-700 mr-2" />
            <Text className="text-lg font-semibold text-gray-900">
              Configurações da Casa
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView className="flex-1">
        <View className="p-6">
          {/* House Info Section */}
          <View className="mb-6">
            <Text className="text-lg font-semibold text-gray-900 mb-4">
              Informações da Casa
            </Text>

            {/* House Name */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">
                Nome da Casa *
              </Text>
              <TextInput
                value={formData.name}
                onChangeText={text =>
                  setFormData(prev => ({ ...prev, name: text }))
                }
                placeholder="Digite o nome da casa"
                className="bg-white border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                style={{ borderColor: errors.name ? '#EF4444' : '#D1D5DB' }}
              />
              {errors.name && (
                <Text className="text-red-500 text-sm mt-1">{errors.name}</Text>
              )}
            </View>

            {/* House Description */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">
                Descrição
              </Text>
              <TextInput
                value={formData.description}
                onChangeText={text =>
                  setFormData(prev => ({ ...prev, description: text }))
                }
                placeholder="Descreva sua casa..."
                multiline
                numberOfLines={3}
                className="bg-white border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
              />
            </View>

            {/* Invite Code */}
            <View className="mb-6">
              <Text className="text-sm font-medium text-gray-700 mb-2">
                Código de Convite
              </Text>
              <View className="bg-gray-100 border border-gray-300 rounded-lg px-4 py-3 flex-row items-center justify-between">
                <Text className="text-gray-900 font-mono text-lg">
                  {house?.inviteCode || 'N/A'}
                </Text>
                <TouchableOpacity
                  onPress={() => router.push('/house/invite')}
                  className="bg-blue-500 px-3 py-1 rounded"
                >
                  <Text className="text-white text-sm font-medium">
                    Gerenciar
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Actions Section */}
          <View className="mb-6">
            <Text className="text-lg font-semibold text-gray-900 mb-4">
              Ações
            </Text>

            {/* Update Button */}
            <TouchableOpacity
              onPress={handleSubmit}
              disabled={updateHouseMutation.isPending}
              className="py-3 px-4 bg-blue-500 rounded-lg mb-4"
            >
              {updateHouseMutation.isPending ? (
                <View className="flex-row items-center justify-center">
                  <ActivityIndicator size="small" color="white" />
                  <Text className="text-white font-semibold ml-2">
                    Salvando...
                  </Text>
                </View>
              ) : (
                <View className="flex-row items-center justify-center">
                  <Save size={20} className="text-white mr-2" />
                  <Text className="text-white font-semibold">
                    Salvar Alterações
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            {/* Leave House Button */}
            <TouchableOpacity
              onPress={handleLeaveHouse}
              disabled={leaveHouseMutation.isPending}
              className="py-3 px-4 bg-orange-500 rounded-lg mb-4"
            >
              {leaveHouseMutation.isPending ? (
                <View className="flex-row items-center justify-center">
                  <ActivityIndicator size="small" color="white" />
                  <Text className="text-white font-semibold ml-2">
                    Saindo...
                  </Text>
                </View>
              ) : (
                <View className="flex-row items-center justify-center">
                  <LogOut size={20} className="text-white mr-2" />
                  <Text className="text-white font-semibold">Sair da Casa</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Warning */}
          <View className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <Text className="text-sm text-yellow-800">
              ⚠️ <Text className="font-medium">Atenção:</Text> Alterações nas
              configurações da casa afetam todos os membros.
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
