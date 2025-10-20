import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Image,
} from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, Camera, Upload, User, X } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { useProfile } from '@/queries/useProfile';
import { usersApi } from '@/api/endpoints';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';

export default function AvatarScreen() {
  const queryClient = useQueryClient();
  const { useUpdateProfile } = useProfile();
  const { user } = useAuthStore();

  const updateProfileMutation = useUpdateProfile();

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permissão necessária',
        'Precisamos de permissão para acessar sua galeria de fotos.'
      );
      return false;
    }
    return true;
  };

  const pickImage = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setSelectedImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Erro', 'Falha ao selecionar imagem');
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permissão necessária',
        'Precisamos de permissão para acessar sua câmera.'
      );
      return;
    }

    try {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setSelectedImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Erro', 'Falha ao tirar foto');
    }
  };

  const uploadAvatar = async () => {
    if (!selectedImage) return;

    setIsUploading(true);
    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('avatar', {
        uri: selectedImage,
        type: 'image/jpeg',
        name: 'avatar.jpg',
      } as any);

      // Upload avatar file
      await usersApi.uploadAvatar(formData);

      // Update profile with new avatar URL
      await updateProfileMutation.mutateAsync({
        name: user?.name, // Keep existing name
      });

      queryClient.invalidateQueries({ queryKey: ['user'] });
      Alert.alert('Sucesso', 'Foto do perfil atualizada com sucesso!');
      router.back();
    } catch (error) {
      console.error('Error uploading avatar:', error);
      Alert.alert('Erro', 'Falha ao fazer upload da foto');
    } finally {
      setIsUploading(false);
    }
  };

  const removeAvatar = () => {
    Alert.alert(
      'Remover foto',
      'Tem certeza que deseja remover sua foto do perfil?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: async () => {
            try {
              await updateProfileMutation.mutateAsync({
                name: user?.name, // Keep existing name
              });
              queryClient.invalidateQueries({ queryKey: ['user'] });
              Alert.alert('Sucesso', 'Foto do perfil removida com sucesso!');
              router.back();
            } catch (error) {
              console.error('Error removing avatar:', error);
              Alert.alert('Erro', 'Falha ao remover foto do perfil');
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
              Foto do Perfil
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView className="flex-1">
        <View className="p-6">
          {/* Current Avatar Preview */}
          <View className="items-center mb-8">
            <View className="w-32 h-32 bg-gray-200 rounded-full items-center justify-center mb-4">
              {selectedImage ? (
                <Image
                  source={{ uri: selectedImage }}
                  className="w-32 h-32 rounded-full"
                  resizeMode="cover"
                />
              ) : (
                <User size={64} className="text-gray-500" />
              )}
            </View>

            {selectedImage && (
              <TouchableOpacity
                onPress={() => setSelectedImage(null)}
                className="absolute top-0 right-0 bg-red-500 rounded-full p-2"
              >
                <X size={16} className="text-white" />
              </TouchableOpacity>
            )}
          </View>

          {/* Action Buttons */}
          <View className="space-y-4">
            <TouchableOpacity
              onPress={pickImage}
              className="bg-white border border-gray-300 rounded-lg p-4 flex-row items-center"
            >
              <Upload size={24} className="text-blue-500 mr-4" />
              <View className="flex-1">
                <Text className="font-medium text-gray-900">
                  Escolher da Galeria
                </Text>
                <Text className="text-sm text-gray-500">
                  Selecione uma foto da sua galeria
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={takePhoto}
              className="bg-white border border-gray-300 rounded-lg p-4 flex-row items-center"
            >
              <Camera size={24} className="text-green-500 mr-4" />
              <View className="flex-1">
                <Text className="font-medium text-gray-900">Tirar Foto</Text>
                <Text className="text-sm text-gray-500">
                  Use a câmera para tirar uma nova foto
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Upload Button */}
          {selectedImage && (
            <View className="mt-8">
              <TouchableOpacity
                onPress={uploadAvatar}
                disabled={isUploading}
                className="py-3 px-4 bg-blue-500 rounded-lg"
              >
                {isUploading ? (
                  <View className="flex-row items-center justify-center">
                    <ActivityIndicator size="small" color="white" />
                    <Text className="text-white font-semibold ml-2">
                      Fazendo upload...
                    </Text>
                  </View>
                ) : (
                  <Text className="text-center font-semibold text-white">
                    Salvar Foto
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          )}

          {/* Remove Avatar Button */}
          <View className="mt-4">
            <TouchableOpacity
              onPress={removeAvatar}
              className="py-3 px-4 bg-red-500 rounded-lg"
            >
              <Text className="text-center font-semibold text-white">
                Remover Foto
              </Text>
            </TouchableOpacity>
          </View>

          {/* Tips */}
          <View className="mt-8 bg-blue-50 rounded-lg p-4">
            <Text className="text-sm text-blue-800 font-medium mb-2">
              💡 Dicas para uma boa foto:
            </Text>
            <Text className="text-sm text-blue-700">
              • Use uma foto clara e bem iluminada{'\n'}• Certifique-se de que
              seu rosto está visível{'\n'}• Evite fotos muito escuras ou
              desfocadas{'\n'}• O formato quadrado funciona melhor
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
