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
  Home,
  ArrowLeft,
} from 'lucide-react-native';

import { Button, Input, Card } from '@/components/ui';
import { useAuth } from '@/queries/useAuth';
import { notificationService } from '@/services/notifications';
import { RegisterRequestSchema } from '@/models/schemas';
import { FieldErrors, PasswordStrengthIndicator } from '@/components/form';
import {
  extractValidationErrors,
  getFieldErrors,
  formatApiError,
  type ValidationErrors,
} from '@/utils/validation';

// Extended schema with confirmPassword for form validation
const registerFormSchema = RegisterRequestSchema.safeExtend({
  confirmPassword: z.string().min(1, 'Confirmação de senha é obrigatória'),
}).refine(data => data.password === data.confirmPassword, {
  message: 'Senhas não coincidem',
  path: ['confirmPassword'],
});

type RegisterFormData = z.infer<typeof registerFormSchema>;

export default function RegisterScreen() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [apiErrors, setApiErrors] = useState<ValidationErrors | null>(null);

  const { useRegister } = useAuth();
  const register = useRegister();

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerFormSchema),
    mode: 'onChange',
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      houseName: '',
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    // Don't proceed if already loading (prevents double submission)
    if (register.isPending) {
      return;
    }

    try {
      setApiErrors(null); // Clear previous errors

      await register.mutateAsync({
        name: data.name,
        email: data.email,
        password: data.password,
        houseName: data.houseName,
      });

      // The register hook already handles saving tokens and user to store
      // So we just need to handle notifications and navigation

      // Solicitar permissões de notificação após registro bem-sucedido
      try {
        await notificationService.requestPermissions();
        await notificationService.registerForPushNotifications();
        notificationService.setupNotificationListeners();
      } catch (error) {
        console.warn('Erro ao configurar notificações:', error);
        // Não bloquear o registro se as notificações falharem
      }

      // Redirecionar para home (código de convite será mostrado na tela da casa)
      router.replace('/(tabs)');
    } catch (error: any) {
      console.error('Register error:', error);

      // Extract validation errors from API response
      const validationErrors = extractValidationErrors(error);
      if (validationErrors) {
        setApiErrors(validationErrors);
      }

      // Format error message for alert
      const errorMessage = formatApiError(error);
      Alert.alert('Erro no Registro', errorMessage);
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
        <View className="flex-1 bg-gradient-to-br from-green-50 to-emerald-100">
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
              Criar nova conta
            </Text>
            <Text className="text-gray-600 text-base">
              Crie sua conta e sua casa para começar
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
                      <>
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
                          editable={!register.isPending}
                        />
                        <FieldErrors
                          errors={getFieldErrors(apiErrors, 'name')}
                        />
                      </>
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
                      <>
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
                          editable={!register.isPending}
                        />
                        <FieldErrors
                          errors={getFieldErrors(apiErrors, 'email')}
                        />
                      </>
                    )}
                  />
                </View>

                {/* House Name Input */}
                <View>
                  <Text className="text-sm font-medium text-gray-700 mb-2">
                    Nome da casa
                  </Text>
                  <Controller
                    control={control}
                    name="houseName"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <>
                        <Input
                          placeholder="Nome da sua casa"
                          value={value}
                          onChangeText={onChange}
                          onBlur={onBlur}
                          autoCapitalize="words"
                          leftIcon={<Home size={20} />}
                          {...(errors.houseName?.message && {
                            error: errors.houseName.message,
                          })}
                          editable={!register.isPending}
                        />
                        <FieldErrors
                          errors={getFieldErrors(apiErrors, 'houseName')}
                        />
                      </>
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
                      <>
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
                          editable={!register.isPending}
                        />
                        <PasswordStrengthIndicator password={value} />
                        <FieldErrors
                          errors={getFieldErrors(apiErrors, 'password')}
                        />
                      </>
                    )}
                  />
                </View>

                {/* Confirm Password Input */}
                <View>
                  <Text className="text-sm font-medium text-gray-700 mb-2">
                    Confirmar senha
                  </Text>
                  <Controller
                    control={control}
                    name="confirmPassword"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <Input
                        placeholder="Confirme sua senha"
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        secureTextEntry={!showConfirmPassword}
                        leftIcon={<Lock size={20} />}
                        rightIcon={
                          <TouchableOpacity
                            onPress={() =>
                              setShowConfirmPassword(!showConfirmPassword)
                            }
                            activeOpacity={0.7}
                          >
                            {showConfirmPassword ? (
                              <EyeOff size={20} />
                            ) : (
                              <Eye size={20} />
                            )}
                          </TouchableOpacity>
                        }
                        {...(errors.confirmPassword?.message && {
                          error: errors.confirmPassword.message,
                        })}
                        editable={!register.isPending}
                      />
                    )}
                  />
                </View>
              </View>
            </Card>

            {/* Register Button */}
            <Button
              onPress={handleSubmit(onSubmit)}
              variant="primary"
              size="lg"
              disabled={!isValid || register.isPending}
              loading={register.isPending}
              title={register.isPending ? 'Criando conta...' : 'Criar conta'}
              style={{ marginBottom: 16 }}
            />

            {/* Login Link */}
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
          </AnimatedView>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
