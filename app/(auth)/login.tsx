import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { Link, router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AnimatedView } from '@/components/ui';
import { Eye, EyeOff, Mail, Lock, ArrowLeft } from 'lucide-react-native';

import { Button, Input, Card } from '@/components/ui';
import { useAuth } from '@/queries/useAuth';
import { notificationService } from '@/services/notifications';

// Schema de validação para login
const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email é obrigatório')
    .email('Email deve ter um formato válido'),
  password: z
    .string()
    .min(1, 'Senha é obrigatória')
    .min(6, 'Senha deve ter pelo menos 6 caracteres'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const [showPassword, setShowPassword] = useState(false);

  const { useLogin } = useAuth();
  const login = useLogin();

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: 'onChange',
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    // Don't proceed if already loading (prevents double submission)
    if (login.isPending) {
      return;
    }

    try {
      await login.mutateAsync({
        email: data.email,
        password: data.password,
      });

      // The login hook already handles saving tokens and user to store
      // So we just need to handle notifications and navigation

      // Solicitar permissões de notificação após login bem-sucedido
      try {
        await notificationService.requestPermissions();
        await notificationService.registerForPushNotifications();
        notificationService.setupNotificationListeners();
      } catch (error) {
        console.warn('Erro ao configurar notificações:', error);
        // Não bloquear o login se as notificações falharem
      }

      // Redirecionar para home
      router.replace('/(tabs)');
    } catch (error: any) {
      console.error('Login error:', error);

      // Extract error message from API response
      let errorMessage = 'Falha no login. Tente novamente.';

      if (error?.response?.data?.message) {
        // Error message from API
        errorMessage = error.response.data.message;
      } else if (error?.message) {
        // Generic error message
        errorMessage = error.message;
      }

      Alert.alert('Erro no Login', errorMessage);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1"
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-1 bg-gradient-to-br from-blue-50 to-indigo-100">
          {/* Header */}
          <AnimatedView
            from={{ opacity: 0, translateY: -20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: 'timing', duration: 500 }}
            className="pt-16 pb-8 px-6"
          >
            <TouchableOpacity
              onPress={() => router.back()}
              className="mb-6"
              activeOpacity={0.7}
            >
              <ArrowLeft size={24} className="text-gray-600" />
            </TouchableOpacity>

            <Text className="text-3xl font-bold text-gray-900 mb-2">
              Bem-vindo de volta!
            </Text>
            <Text className="text-gray-600 text-base">
              Entre na sua conta para continuar
            </Text>
          </AnimatedView>

          {/* Form */}
          <AnimatedView
            from={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: 'timing', duration: 500, delay: 200 }}
            className="flex-1 px-6"
          >
            <Card padding="lg" style={{ marginBottom: 24 }}>
              <View className="space-y-4">
                {/* Email Input */}
                <View>
                  <Text className="text-sm font-medium text-gray-700 mb-2">
                    Email
                  </Text>
                  <Controller
                    control={control}
                    name="email"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <Input
                        placeholder="seu@email.com"
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                        leftIcon={<Mail size={20} />}
                        {...(errors.email?.message && {
                          error: errors.email.message,
                        })}
                        editable={!login.isPending}
                      />
                    )}
                  />
                </View>

                {/* Password Input */}
                <View>
                  <Text className="text-sm font-medium text-gray-700 mb-2">
                    Senha
                  </Text>
                  <Controller
                    control={control}
                    name="password"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <Input
                        placeholder="Sua senha"
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        secureTextEntry={!showPassword}
                        leftIcon={<Lock size={20} />}
                        rightIcon={
                          <TouchableOpacity
                            onPress={() => setShowPassword(!showPassword)}
                            activeOpacity={0.7}
                          >
                            {showPassword ? (
                              <EyeOff size={20} />
                            ) : (
                              <Eye size={20} />
                            )}
                          </TouchableOpacity>
                        }
                        {...(errors.password?.message && {
                          error: errors.password.message,
                        })}
                        editable={!login.isPending}
                      />
                    )}
                  />
                </View>

                {/* Forgot Password Link */}
                <TouchableOpacity
                  onPress={() => {
                    Alert.alert(
                      'Recuperação de Senha',
                      'Esta funcionalidade será implementada em breve. Entre em contato com o suporte.',
                      [{ text: 'OK' }]
                    );
                  }}
                  className="self-end"
                  activeOpacity={0.7}
                >
                  <Text className="text-blue-600 text-sm font-medium">
                    Esqueceu a senha?
                  </Text>
                </TouchableOpacity>
              </View>
            </Card>

            {/* Login Button */}
            <Button
              onPress={handleSubmit(onSubmit)}
              variant="primary"
              size="lg"
              disabled={!isValid || login.isPending}
              loading={login.isPending}
              title={login.isPending ? 'Entrando...' : 'Entrar'}
              style={{ marginBottom: 16 }}
            />

            {/* Register Link */}
            <View className="flex-row items-center justify-center">
              <Text className="text-gray-600">Não tem uma conta? </Text>
              <Link href="/(auth)/register" asChild>
                <TouchableOpacity activeOpacity={0.7}>
                  <Text className="text-blue-600 font-semibold">
                    Criar conta
                  </Text>
                </TouchableOpacity>
              </Link>
            </View>

            {/* Join House Link */}
            <View className="flex-row items-center justify-center mt-4">
              <Text className="text-gray-600">Tem um código de convite? </Text>
              <Link href="/(auth)/join-house" asChild>
                <TouchableOpacity activeOpacity={0.7}>
                  <Text className="text-blue-600 font-semibold">
                    Entrar em casa
                  </Text>
                </TouchableOpacity>
              </Link>
            </View>
          </AnimatedView>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
