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
import { ArrowLeft, Save, User } from 'lucide-react-native';
import { useAuth } from '@/queries/useAuth';
import { useAuthStore } from '@/store/authStore';

export default function EditProfileScreen() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const { useUpdateProfile } = useAuth();

  const updateProfileMutation = useUpdateProfile();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    bio: '',
    timezone: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Update form when user data loads
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        bio: user.bio || '',
        timezone: user.timezone || '',
      });
    }
  }, [user]);

  const handleSubmit = async () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Nome é obrigatório';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email é obrigatório';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email inválido';
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      try {
        await updateProfileMutation.mutateAsync({
          name: formData.name,
          email: formData.email,
          bio: formData.bio || undefined,
          timezone: formData.timezone || undefined,
        });

        queryClient.invalidateQueries({ queryKey: ['user'] });
        Alert.alert('Sucesso', 'Perfil atualizado com sucesso!');
        router.back();
      } catch (error: any) {
        console.error('Error updating profile:', error);
        Alert.alert('Erro', 'Falha ao atualizar perfil. Tente novamente.');
      }
    }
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
              Editar Perfil
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView className="flex-1">
        <View className="p-6">
          {/* Profile Picture Section */}
          <View className="mb-6">
            <Text className="text-sm font-medium text-gray-700 mb-3">
              Foto do Perfil
            </Text>
            <TouchableOpacity
              onPress={() => router.push('/profile/avatar')}
              className="bg-white border border-gray-300 rounded-lg p-4 flex-row items-center"
            >
              <View className="w-16 h-16 bg-gray-200 rounded-full mr-4 items-center justify-center">
                <User size={32} className="text-gray-500" />
              </View>
              <View className="flex-1">
                <Text className="font-medium text-gray-900">
                  Alterar foto do perfil
                </Text>
                <Text className="text-sm text-gray-500">
                  Toque para fazer upload de uma nova foto
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Name */}
          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-2">
              Nome *
            </Text>
            <TextInput
              value={formData.name}
              onChangeText={text =>
                setFormData(prev => ({ ...prev, name: text }))
              }
              placeholder="Digite seu nome"
              className="bg-white border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
              style={{ borderColor: errors.name ? '#EF4444' : '#D1D5DB' }}
            />
            {errors.name && (
              <Text className="text-red-500 text-sm mt-1">{errors.name}</Text>
            )}
          </View>

          {/* Email */}
          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-2">
              Email *
            </Text>
            <TextInput
              value={formData.email}
              onChangeText={text =>
                setFormData(prev => ({ ...prev, email: text }))
              }
              placeholder="Digite seu email"
              keyboardType="email-address"
              autoCapitalize="none"
              className="bg-white border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
              style={{ borderColor: errors.email ? '#EF4444' : '#D1D5DB' }}
            />
            {errors.email && (
              <Text className="text-red-500 text-sm mt-1">{errors.email}</Text>
            )}
          </View>

          {/* Bio */}
          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-2">
              Biografia
            </Text>
            <TextInput
              value={formData.bio}
              onChangeText={text =>
                setFormData(prev => ({ ...prev, bio: text }))
              }
              placeholder="Conte um pouco sobre você..."
              multiline
              numberOfLines={3}
              className="bg-white border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
            />
          </View>

          {/* Timezone */}
          <View className="mb-6">
            <Text className="text-sm font-medium text-gray-700 mb-2">
              Fuso Horário
            </Text>
            <TextInput
              value={formData.timezone}
              onChangeText={text =>
                setFormData(prev => ({ ...prev, timezone: text }))
              }
              placeholder="Ex: America/Sao_Paulo"
              className="bg-white border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
            />
            <Text className="text-xs text-gray-500 mt-1">
              Deixe vazio para usar o fuso horário do dispositivo
            </Text>
          </View>

          {/* Buttons */}
          <View className="flex-row space-x-3">
            <TouchableOpacity
              onPress={() => router.back()}
              className="flex-1 py-3 px-4 bg-gray-200 rounded-lg"
            >
              <Text className="text-center font-semibold text-gray-700">
                Cancelar
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleSubmit}
              disabled={updateProfileMutation.isPending}
              className="flex-1 py-3 px-4 bg-blue-500 rounded-lg"
            >
              {updateProfileMutation.isPending ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <View className="flex-row items-center justify-center">
                  <Save size={20} className="text-white mr-2" />
                  <Text className="text-center font-semibold text-white">
                    Salvar
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
