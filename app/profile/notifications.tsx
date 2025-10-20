import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, Bell, Smartphone, Mail } from 'lucide-react-native';
// import { useProfile } from '@/queries/useProfile';

interface NotificationPreferences {
  emailReminders?: boolean;
  pushReminders?: boolean;
  weeklySummary?: boolean;
  overdueAlerts?: boolean;
}

export default function NotificationsScreen() {
  // Removido hook não utilizado; salvamento agora usa notificationsApi diretamente

  const [preferences, setPreferences] = useState<NotificationPreferences>({
    emailReminders: true,
    pushReminders: true,
    weeklySummary: false,
    overdueAlerts: true,
  });

  const [isLoading, setIsLoading] = useState(false);

  // Load current preferences from API
  useEffect(() => {
    // Carregar preferências reais da API
    let mounted = true;
    (async () => {
      try {
        const { notificationsApi } = await import(
          '@/api/endpoints/notifications'
        );
        const res = await notificationsApi.getPreferences();
        if (!mounted) return;
        const payload =
          (res as any)?.data?.preferences ?? (res as any)?.preferences ?? {};
        setPreferences(prev => ({
          emailReminders: payload.emailReminders ?? prev.emailReminders,
          pushReminders: payload.pushReminders ?? prev.pushReminders,
          weeklySummary: payload.weeklySummary ?? prev.weeklySummary,
          overdueAlerts: payload.overdueAlerts ?? prev.overdueAlerts,
        }));
      } catch (e) {
        console.warn('Falha ao carregar preferências de notificação', e);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handleToggle = (key: keyof NotificationPreferences) => {
    setPreferences(prev => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      const { notificationsApi } = await import(
        '@/api/endpoints/notifications'
      );
      await notificationsApi.updatePreferences(preferences);
      Alert.alert('Sucesso', 'Preferências de notificação atualizadas!');
      router.back();
    } catch (error) {
      console.error('Error updating preferences:', error);
      Alert.alert('Erro', 'Falha ao atualizar preferências');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTestNotification = () => {
    Alert.alert(
      'Teste de Notificação',
      'Esta é uma notificação de teste. Se você recebeu esta notificação, as configurações estão funcionando corretamente.',
      [{ text: 'OK' }]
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
              Notificações
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView className="flex-1">
        <View className="p-6">
          {/* Push Notifications Section */}
          <View className="mb-6">
            <Text className="text-lg font-semibold text-gray-900 mb-4">
              Notificações Push
            </Text>

            <View className="bg-white rounded-lg p-4 mb-4">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                  <Smartphone size={24} className="text-blue-500 mr-3" />
                  <View className="flex-1">
                    <Text className="font-medium text-gray-900">
                      Notificações Push
                    </Text>
                    <Text className="text-sm text-gray-500">
                      Receber notificações no dispositivo
                    </Text>
                  </View>
                </View>
                <Switch
                  value={preferences.pushReminders ?? true}
                  onValueChange={() => handleToggle('pushReminders')}
                  trackColor={{ false: '#E5E7EB', true: '#3B82F6' }}
                  thumbColor={
                    (preferences.pushReminders ?? true) ? '#FFFFFF' : '#FFFFFF'
                  }
                />
              </View>
            </View>

            <View className="bg-white rounded-lg p-4">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                  <Bell size={24} className="text-orange-500 mr-3" />
                  <View className="flex-1">
                    <Text className="font-medium text-gray-900">
                      Lembretes Push
                    </Text>
                    <Text className="text-sm text-gray-500">
                      Notificações sobre tarefas pendentes
                    </Text>
                  </View>
                </View>
                <Switch
                  value={preferences.pushReminders ?? true}
                  onValueChange={() => handleToggle('pushReminders')}
                  trackColor={{ false: '#E5E7EB', true: '#3B82F6' }}
                  thumbColor={
                    (preferences.pushReminders ?? true) ? '#FFFFFF' : '#FFFFFF'
                  }
                />
              </View>
            </View>
          </View>

          {/* Email Notifications Section */}
          <View className="mb-6">
            <Text className="text-lg font-semibold text-gray-900 mb-4">
              Notificações por Email
            </Text>

            <View className="bg-white rounded-lg p-4 mb-4">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                  <Mail size={24} className="text-green-500 mr-3" />
                  <View className="flex-1">
                    <Text className="font-medium text-gray-900">
                      Lembretes por Email
                    </Text>
                    <Text className="text-sm text-gray-500">
                      Receber notificações por email
                    </Text>
                  </View>
                </View>
                <Switch
                  value={preferences.emailReminders ?? true}
                  onValueChange={() => handleToggle('emailReminders')}
                  trackColor={{ false: '#E5E7EB', true: '#3B82F6' }}
                  thumbColor={
                    (preferences.emailReminders ?? true) ? '#FFFFFF' : '#FFFFFF'
                  }
                />
              </View>
            </View>

            <View className="bg-white rounded-lg p-4 mb-4">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                  <Bell size={24} className="text-red-500 mr-3" />
                  <View className="flex-1">
                    <Text className="font-medium text-gray-900">
                      Alertas de Atraso
                    </Text>
                    <Text className="text-sm text-gray-500">
                      Alertas sobre tarefas próximas do prazo
                    </Text>
                  </View>
                </View>
                <Switch
                  value={preferences.overdueAlerts ?? true}
                  onValueChange={() => handleToggle('overdueAlerts')}
                  trackColor={{ false: '#E5E7EB', true: '#3B82F6' }}
                  thumbColor={
                    (preferences.overdueAlerts ?? true) ? '#FFFFFF' : '#FFFFFF'
                  }
                />
              </View>
            </View>

            <View className="bg-white rounded-lg p-4 mb-4">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                  <Bell size={24} className="text-purple-500 mr-3" />
                  <View className="flex-1">
                    <Text className="font-medium text-gray-900">
                      Notificações Push
                    </Text>
                    <Text className="text-sm text-gray-500">
                      Notificações sobre mudanças na casa
                    </Text>
                  </View>
                </View>
                <Switch
                  value={preferences.pushReminders ?? true}
                  onValueChange={() => handleToggle('pushReminders')}
                  trackColor={{ false: '#E5E7EB', true: '#3B82F6' }}
                  thumbColor={
                    (preferences.pushReminders ?? true) ? '#FFFFFF' : '#FFFFFF'
                  }
                />
              </View>
            </View>

            <View className="bg-white rounded-lg p-4">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                  <Bell size={24} className="text-indigo-500 mr-3" />
                  <View className="flex-1">
                    <Text className="font-medium text-gray-900">
                      Resumo Semanal
                    </Text>
                    <Text className="text-sm text-gray-500">
                      Resumo semanal de atividades
                    </Text>
                  </View>
                </View>
                <Switch
                  value={preferences.weeklySummary ?? false}
                  onValueChange={() => handleToggle('weeklySummary')}
                  trackColor={{ false: '#E5E7EB', true: '#3B82F6' }}
                  thumbColor={
                    (preferences.weeklySummary ?? false) ? '#FFFFFF' : '#FFFFFF'
                  }
                />
              </View>
            </View>
          </View>

          {/* Test Notification */}
          <View className="mb-6">
            <TouchableOpacity
              onPress={handleTestNotification}
              className="bg-blue-500 rounded-lg p-4 flex-row items-center justify-center"
            >
              <Bell size={20} className="text-white mr-2" />
              <Text className="text-white font-semibold">
                Testar Notificação
              </Text>
            </TouchableOpacity>
          </View>

          {/* Save Button */}
          <TouchableOpacity
            onPress={handleSave}
            disabled={isLoading}
            className="py-3 px-4 bg-green-500 rounded-lg"
          >
            {isLoading ? (
              <View className="flex-row items-center justify-center">
                <ActivityIndicator size="small" color="white" />
                <Text className="text-white font-semibold ml-2">
                  Salvando...
                </Text>
              </View>
            ) : (
              <Text className="text-center font-semibold text-white">
                Salvar Preferências
              </Text>
            )}
          </TouchableOpacity>

          {/* Info */}
          <View className="mt-6 bg-gray-100 rounded-lg p-4">
            <Text className="text-sm text-gray-600">
              💡 <Text className="font-medium">Dica:</Text> Você pode ajustar
              essas configurações a qualquer momento. As notificações push
              dependem das configurações do seu dispositivo.
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
