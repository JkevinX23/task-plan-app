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
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  Key,
  ArrowLeft,
} from 'lucide-react-native';

import { Button, Input, Card } from '@/components/ui';
import { useAuth } from '@/queries/useAuth';
import { useAuthStore } from '@/store/authStore';

// Schema de validação para entrar em casa
const joinHouseSchema = z.object({
  name: z
    .string()
    .min(1, 'Nome é obrigatório')
    .min(2, 'Nome deve ter pelo menos 2 caracteres'),
  email: z
    .string()
    .min(1, 'Email é obrigatório')
    .email('Email deve ter um formato válido'),
  password: z
    .string()
    .min(1, 'Senha é obrigatória')
    .min(6, 'Senha deve ter pelo menos 6 caracteres'),
  inviteCode: z
    .string()
    .min(1, 'Código de convite é obrigatório')
    .min(6, 'Código de convite deve ter pelo menos 6 caracteres'),
});

type JoinHouseFormData = z.infer<typeof joinHouseSchema>;

export default function JoinHouseScreen() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { useRegister } = useAuth();
  const register = useRegister();
  const { setUser, setTokens } = useAuthStore();

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<JoinHouseFormData>({
    resolver: zodResolver(joinHouseSchema),
    mode: 'onChange',
    defaultValues: {
      name: '',
      email: '',
      password: '',
      inviteCode: '',
    },
  });

  const onSubmit = async (data: JoinHouseFormData) => {
    try {
      setIsLoading(true);

      const result = await register.mutateAsync({
        name: data.name,
        email: data.email,
        password: data.password,
        houseInviteCode: data.inviteCode,
      });

      // Salvar dados no store
      setUser(result.user);
      setTokens(result.tokens.accessToken, result.tokens.refreshToken);

      // Redirecionar para home
      router.replace('/(tabs)');
    } catch (error) {
      console.error('Join house error:', error);
      Alert.alert(
        'Erro',
        'Falha ao entrar na casa. Verifique o código de convite.'
      );
    } finally {
      setIsLoading(false);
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
        <View className="flex-1 bg-gradient-to-br from-purple-50 to-pink-100">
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
              Entrar em casa existente
            </Text>
            <Text className="text-gray-600 text-base">
              Use o código de convite para entrar na casa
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
                {/* Name Input */}
                <View>
                  <Text className="text-sm font-medium text-gray-700 mb-2">
                    Nome completo
                  </Text>
                  <Controller
                    control={control}
                    name="name"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <Input
                        placeholder="Seu nome completo"
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        autoCapitalize="words"
                        leftIcon={<User size={20} />}
                        {...(errors.name?.message && {
                          error: errors.name.message,
                        })}
                        editable={!isLoading}
                      />
                    )}
                  />
                </View>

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
                        editable={!isLoading}
                      />
                    )}
                  />
                </View>

                {/* Invite Code Input */}
                <View>
                  <Text className="text-sm font-medium text-gray-700 mb-2">
                    Código de convite
                  </Text>
                  <Controller
                    control={control}
                    name="inviteCode"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <Input
                        placeholder="Código de convite da casa"
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        autoCapitalize="characters"
                        leftIcon={<Key size={20} />}
                        {...(errors.inviteCode?.message && {
                          error: errors.inviteCode.message,
                        })}
                        editable={!isLoading}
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
                        editable={!isLoading}
                      />
                    )}
                  />
                </View>
              </View>
            </Card>

            {/* Join Button */}
            <Button
              onPress={handleSubmit(onSubmit)}
              variant="primary"
              size="lg"
              disabled={!isValid || isLoading}
              loading={isLoading}
              title={isLoading ? 'Entrando...' : 'Entrar na casa'}
              style={{ marginBottom: 16 }}
            />

            {/* Other Options */}
            <View className="space-y-4">
              <View className="flex-row items-center justify-center">
                <Text className="text-gray-600">Não tem uma conta? </Text>
                <Link href="/(auth)/register" asChild>
                  <TouchableOpacity activeOpacity={0.7}>
                    <Text className="text-blue-600 font-semibold">
                      Criar nova casa
                    </Text>
                  </TouchableOpacity>
                </Link>
              </View>

              <View className="flex-row items-center justify-center">
                <Text className="text-gray-600">Já tem uma conta? </Text>
                <Link href="/(auth)/login" asChild>
                  <TouchableOpacity activeOpacity={0.7}>
                    <Text className="text-blue-600 font-semibold">
                      Fazer login
                    </Text>
                  </TouchableOpacity>
                </Link>
              </View>
            </View>
          </AnimatedView>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
