import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Share,
} from 'react-native';
import { router } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Copy,
  Share as ShareIcon,
  Mail,
  MessageCircle,
  RefreshCw,
} from 'lucide-react-native';
import { useHouse } from '@/queries/useHouse';
import { useAuthStore } from '@/store/authStore';

export default function HouseInviteScreen() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const houseHooks = useHouse();

  const { data: house } = houseHooks.useHouse(user?.houseId || '');
  const regenerateInviteCodeMutation = houseHooks.useGenerateInviteCode();

  const [isSharing, setIsSharing] = useState(false);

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

  const handleShareViaEmail = () => {
    Alert.alert(
      'Compartilhar por Email',
      'Esta funcionalidade será implementada em breve. Por enquanto, você pode copiar o código de convite e enviar manualmente.',
      [{ text: 'OK' }]
    );
  };

  const handleShareViaWhatsApp = () => {
    Alert.alert(
      'Compartilhar via WhatsApp',
      'Esta funcionalidade será implementada em breve. Por enquanto, você pode copiar o código de convite e enviar manualmente.',
      [{ text: 'OK' }]
    );
  };

  const handleRegenerateCode = () => {
    Alert.alert(
      'Regenerar Código',
      'Tem certeza que deseja gerar um novo código de convite? O código atual não funcionará mais.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Regenerar',
          onPress: async () => {
            try {
              if (house?.id) {
                await regenerateInviteCodeMutation.mutateAsync(house.id);
              }
              queryClient.invalidateQueries({ queryKey: ['house'] });
              Alert.alert('Sucesso', 'Novo código de convite gerado!');
            } catch (error) {
              console.error('Error regenerating code:', error);
              Alert.alert('Erro', 'Falha ao gerar novo código');
            }
          },
        },
      ]
    );
  };

  const inviteMessage = `🏠 Convite para ${house?.name}

Olá! Você foi convidado para participar da casa "${house?.name}" no TaskPlan.

📋 Código de convite: ${house?.inviteCode}

Para aceitar o convite:
1. Baixe o app TaskPlan
2. Na tela de login, toque em "Entrar com código"
3. Digite o código: ${house?.inviteCode}

Esperamos você na nossa casa! 🎉`;

  const handleShareInvite = async () => {
    setIsSharing(true);
    try {
      await Share.share({
        message: inviteMessage,
        title: `Convite para ${house?.name}`,
      });
    } catch (error) {
      console.error('Share error:', error);
    } finally {
      setIsSharing(false);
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
              Convidar Membros
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView className="flex-1">
        <View className="p-6">
          {/* Invite Code Section */}
          <View className="mb-6">
            <Text className="text-lg font-semibold text-gray-900 mb-4">
              Código de Convite
            </Text>

            <View className="bg-white border border-gray-300 rounded-lg p-4 mb-4">
              <Text className="text-sm text-gray-600 mb-2">
                Compartilhe este código com pessoas que você quer convidar:
              </Text>
              <View className="bg-gray-100 rounded-lg p-4 mb-4">
                <Text className="text-2xl font-mono text-center text-gray-900 font-bold">
                  {house?.inviteCode || 'N/A'}
                </Text>
              </View>

              <TouchableOpacity
                onPress={handleCopyInviteCode}
                className="bg-blue-500 rounded-lg p-3 flex-row items-center justify-center"
              >
                <Copy size={20} className="text-white mr-2" />
                <Text className="text-white font-semibold">Copiar Código</Text>
              </TouchableOpacity>
            </View>

            {/* Regenerate Code */}
            <TouchableOpacity
              onPress={handleRegenerateCode}
              disabled={regenerateInviteCodeMutation.isPending}
              className="bg-gray-500 rounded-lg p-3 flex-row items-center justify-center"
            >
              {regenerateInviteCodeMutation.isPending ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <>
                  <RefreshCw size={20} className="text-white mr-2" />
                  <Text className="text-white font-semibold">
                    Gerar Novo Código
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Share Options */}
          <View className="mb-6">
            <Text className="text-lg font-semibold text-gray-900 mb-4">
              Compartilhar Convite
            </Text>

            <View className="space-y-3">
              {/* Share Complete Invite */}
              <TouchableOpacity
                onPress={handleShareInvite}
                disabled={isSharing}
                className="bg-green-500 rounded-lg p-4 flex-row items-center"
              >
                {isSharing ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <ShareIcon size={24} className="text-white mr-3" />
                )}
                <View className="flex-1">
                  <Text className="text-white font-semibold">
                    Compartilhar Convite Completo
                  </Text>
                  <Text className="text-green-100 text-sm">
                    Envia mensagem com instruções completas
                  </Text>
                </View>
              </TouchableOpacity>

              {/* Share via Email */}
              <TouchableOpacity
                onPress={handleShareViaEmail}
                className="bg-blue-500 rounded-lg p-4 flex-row items-center"
              >
                <Mail size={24} className="text-white mr-3" />
                <View className="flex-1">
                  <Text className="text-white font-semibold">
                    Enviar por Email
                  </Text>
                  <Text className="text-blue-100 text-sm">
                    Compartilhe via email (em breve)
                  </Text>
                </View>
              </TouchableOpacity>

              {/* Share via WhatsApp */}
              <TouchableOpacity
                onPress={handleShareViaWhatsApp}
                className="bg-green-600 rounded-lg p-4 flex-row items-center"
              >
                <MessageCircle size={24} className="text-white mr-3" />
                <View className="flex-1">
                  <Text className="text-white font-semibold">
                    Compartilhar via WhatsApp
                  </Text>
                  <Text className="text-green-100 text-sm">
                    Envie via WhatsApp (em breve)
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>

          {/* Instructions */}
          <View className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <Text className="text-sm text-blue-800 font-medium mb-2">
              📋 Como funciona:
            </Text>
            <Text className="text-sm text-blue-700">
              1. Compartilhe o código de convite com a pessoa{'\n'}
              2. Ela deve baixar o app TaskPlan{'\n'}
              3. Na tela de login, tocar em "Entrar com código"{'\n'}
              4. Digitar o código: {house?.inviteCode}
              {'\n'}
              5. Pronto! Ela será adicionada à casa
            </Text>
          </View>

          {/* Tips */}
          <View className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <Text className="text-sm text-yellow-800 font-medium mb-2">
              💡 Dicas:
            </Text>
            <Text className="text-sm text-yellow-700">
              • O código de convite é único para sua casa{'\n'}• Você pode
              regenerar o código a qualquer momento{'\n'}• Compartilhe apenas
              com pessoas de confiança{'\n'}• O código não expira, mas pode ser
              regenerado
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
