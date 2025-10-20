import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { useForm, Controller, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AnimatedView } from '@/components/ui';
import {
  ArrowLeft,
  Save,
  Calendar,
  Clock,
  AlertCircle,
} from 'lucide-react-native';

import {
  Button,
  Input,
  Card,
  DatePicker,
  RecurrencePattern,
  AttachmentUpload,
} from '@/components/ui';
import { useTasks } from '@/queries/useTasks';
import { useHouse as useHouseHooks } from '@/queries/useHouse';
import { useTags } from '@/queries/useTags';
import { useAuthStore } from '@/store/authStore';
import { CreateTaskRequestSchema } from '@/models/schemas';
import { FieldErrors } from '@/components/form';
import {
  extractValidationErrors,
  getFieldErrors,
  formatApiError,
  type ValidationErrors,
} from '@/utils/validation';

// Extend CreateTaskRequestSchema for form-specific needs
const createTaskFormSchema = CreateTaskRequestSchema.safeExtend({
  // Form-specific extensions if needed
}).refine(
  data => {
    // Additional validation for task type requirements
    if (data.type === 'RECURRING' && !data.recurrence) {
      return false;
    }
    if (data.type === 'ON_DATE' && !data.date) {
      return false;
    }
    return true;
  },
  {
    message: 'Tipo de tarefa requer configuração específica',
    path: ['type'],
  }
);

type CreateTaskFormData = z.infer<typeof createTaskFormSchema>;

export default function CreateTaskScreen() {
  const { user } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedAssignees, setSelectedAssignees] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [attachments, setAttachments] = useState<any[]>([]);
  const [apiErrors, setApiErrors] = useState<ValidationErrors | null>(null);

  const taskHooks = useTasks();
  const tagHooks = useTags();

  const createTask = taskHooks.useCreateTask();
  const { data: houseMembers } = useHouseHooks().useHouseMembers(
    user?.houseId || ''
  );
  const { data: tags } = tagHooks.useTags(user?.houseId || '');

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<CreateTaskFormData>({
    resolver: zodResolver(createTaskFormSchema),
    mode: 'onChange',
    defaultValues: {
      title: '',
      description: '',
      type: 'ON_DATE',
      priority: 'MEDIUM',
      recurrence: undefined,
      date: undefined,
      userIds: [],
      tagIds: [],
    },
  });

  const onSubmit = async (data: CreateTaskFormData) => {
    try {
      setIsLoading(true);
      setApiErrors(null); // Clear previous errors

      await createTask.mutateAsync({
        houseId: user?.houseId || '',
        data: {
          title: data.title as string,
          type: data.type as string,
          userIds: selectedAssignees,
          description: data.description as string | undefined,
          priority: data.priority as string | undefined,
          recurrence: data.recurrence as any,
          date: data.date as string | undefined,
          tagIds: selectedTags.length > 0 ? selectedTags : undefined,
        },
      });

      Alert.alert('Sucesso', 'Tarefa criada com sucesso!', [
        {
          text: 'OK',
          onPress: () => router.replace('/(tabs)/tasks'),
        },
      ]);
    } catch (error: any) {
      console.error('Create task error:', error);

      // Extract validation errors from API response
      const validationErrors = extractValidationErrors(error);
      if (validationErrors) {
        setApiErrors(validationErrors);
      }

      // Format error message for alert
      const errorMessage = formatApiError(error);
      Alert.alert('Erro ao Criar Tarefa', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleAssignee = (userId: string) => {
    setSelectedAssignees(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const toggleTag = (tagId: string) => {
    setSelectedTags(prev =>
      prev.includes(tagId) ? prev.filter(id => id !== tagId) : [...prev, tagId]
    );
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1"
    >
      <View className="flex-1 bg-gray-50">
        {/* Header */}
        <AnimatedView
          from={{ opacity: 0, translateY: -20 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 500 }}
          className="bg-white px-6 pt-16 pb-4 shadow-sm"
        >
          <View className="flex-row items-center justify-between">
            <TouchableOpacity
              onPress={() => router.back()}
              className="mr-4"
              activeOpacity={0.7}
            >
              <ArrowLeft size={24} className="text-gray-600" />
            </TouchableOpacity>
            <Text className="text-xl font-bold text-gray-900 flex-1">
              Criar Tarefa
            </Text>
            <Button
              onPress={handleSubmit(onSubmit)}
              variant="primary"
              size="sm"
              disabled={!isValid || isLoading}
              loading={isLoading}
              title="Salvar"
              icon={
                !isLoading ? (
                  <Save size={16} className="text-white mr-1" />
                ) : undefined
              }
            />
          </View>
        </AnimatedView>

        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
        >
          {/* Basic Info */}
          <AnimatedView
            from={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: 'timing', duration: 500, delay: 200 }}
            className="px-6 py-4"
          >
            <Card padding="md">
              <Text className="text-lg font-semibold text-gray-900 mb-4">
                Informações Básicas
              </Text>

              <View className="space-y-4">
                {/* Title */}
                <View>
                  <Text className="text-sm font-medium text-gray-700 mb-2">
                    Título *
                  </Text>
                  <Controller
                    control={control}
                    name="title"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <>
                        <Input
                          placeholder="Título da tarefa"
                          value={value as string}
                          onChangeText={onChange}
                          onBlur={onBlur}
                          {...(errors.title?.message && {
                            error: errors.title.message,
                          })}
                          editable={!isLoading}
                        />
                        <FieldErrors
                          errors={getFieldErrors(apiErrors, 'title')}
                        />
                      </>
                    )}
                  />
                </View>

                {/* Description */}
                <View>
                  <Text className="text-sm font-medium text-gray-700 mb-2">
                    Descrição
                  </Text>
                  <Controller
                    control={control}
                    name="description"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <>
                        <Input
                          placeholder="Descrição da tarefa (opcional)"
                          value={value as string}
                          onChangeText={onChange}
                          onBlur={onBlur}
                          multiline
                          numberOfLines={3}
                          {...(errors.description?.message && {
                            error: errors.description.message,
                          })}
                          editable={!isLoading}
                        />
                        <FieldErrors
                          errors={getFieldErrors(apiErrors, 'description')}
                        />
                      </>
                    )}
                  />
                </View>
              </View>
            </Card>
          </AnimatedView>

          {/* Type and Priority */}
          <AnimatedView
            from={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: 'timing', duration: 500, delay: 300 }}
            className="px-6 py-4"
          >
            <Card padding="md">
              <Text className="text-lg font-semibold text-gray-900 mb-4">
                Tipo e Prioridade
              </Text>

              <View className="space-y-4">
                {/* Type */}
                <View>
                  <Text className="text-sm font-medium text-gray-700 mb-2">
                    Tipo *
                  </Text>
                  <Controller
                    control={control}
                    name="type"
                    render={({ field: { onChange, value } }) => (
                      <View className="flex-row space-x-2">
                        {[
                          {
                            value: 'ON_DATE',
                            label: 'Com data',
                            icon: Calendar,
                          },
                          {
                            value: 'RECURRING',
                            label: 'Recorrente',
                            icon: Clock,
                          },
                          {
                            value: 'NO_DEADLINE',
                            label: 'Sem prazo',
                            icon: AlertCircle,
                          },
                        ].map(type => {
                          const Icon = type.icon;
                          const isSelected = value === type.value;

                          return (
                            <TouchableOpacity
                              key={type.value}
                              onPress={() => onChange(type.value)}
                              className={`flex-1 flex-row items-center justify-center px-3 py-2 rounded-lg border ${
                                isSelected
                                  ? 'bg-blue-50 border-blue-500'
                                  : 'bg-gray-50 border-gray-300'
                              }`}
                              activeOpacity={0.7}
                            >
                              <Icon
                                size={16}
                                className={
                                  isSelected
                                    ? 'text-blue-600 mr-1'
                                    : 'text-gray-600 mr-1'
                                }
                              />
                              <Text
                                className={`text-sm font-medium ${
                                  isSelected ? 'text-blue-600' : 'text-gray-600'
                                }`}
                              >
                                {type.label}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    )}
                  />
                </View>

                {/* Priority */}
                <View>
                  <Text className="text-sm font-medium text-gray-700 mb-2">
                    Prioridade *
                  </Text>
                  <Controller
                    control={control}
                    name="priority"
                    render={({ field: { onChange, value } }) => (
                      <View className="flex-row space-x-2">
                        {[
                          { value: 'LOW', label: 'Baixa', color: 'green' },
                          { value: 'MEDIUM', label: 'Média', color: 'yellow' },
                          { value: 'HIGH', label: 'Alta', color: 'orange' },
                          { value: 'URGENT', label: 'Urgente', color: 'red' },
                        ].map(priority => {
                          const isSelected = value === priority.value;

                          return (
                            <TouchableOpacity
                              key={priority.value}
                              onPress={() => onChange(priority.value)}
                              className={`flex-1 px-3 py-2 rounded-lg border ${
                                isSelected
                                  ? `bg-${priority.color}-50 border-${priority.color}-500`
                                  : 'bg-gray-50 border-gray-300'
                              }`}
                              activeOpacity={0.7}
                            >
                              <Text
                                className={`text-sm font-medium text-center ${
                                  isSelected
                                    ? `text-${priority.color}-600`
                                    : 'text-gray-600'
                                }`}
                              >
                                {priority.label}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    )}
                  />
                </View>
              </View>
            </Card>
          </AnimatedView>

          {/* Assignees */}
          {houseMembers && houseMembers.length > 0 && (
            <AnimatedView
              from={{ opacity: 0, translateY: 20 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ type: 'timing', duration: 500, delay: 400 }}
              className="px-6 py-4"
            >
              <Card padding="md">
                <Text className="text-lg font-semibold text-gray-900 mb-4">
                  Responsáveis *
                </Text>
                <View className="space-y-2">
                  {houseMembers.map(member => {
                    const isSelected = selectedAssignees.includes(member.id);

                    return (
                      <TouchableOpacity
                        key={member.id}
                        onPress={() => toggleAssignee(member.id)}
                        className={`flex-row items-center p-3 rounded-lg border ${
                          isSelected
                            ? 'bg-blue-50 border-blue-500'
                            : 'bg-gray-50 border-gray-300'
                        }`}
                        activeOpacity={0.7}
                      >
                        <View className="w-8 h-8 bg-blue-100 rounded-full items-center justify-center mr-3">
                          <Text className="text-blue-600 font-semibold text-sm">
                            {member.name.charAt(0).toUpperCase()}
                          </Text>
                        </View>
                        <Text className="flex-1 text-gray-900 font-medium">
                          {member.name}
                        </Text>
                        {isSelected && (
                          <View className="w-5 h-5 bg-blue-600 rounded-full items-center justify-center">
                            <Text className="text-white text-xs">✓</Text>
                          </View>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </Card>
            </AnimatedView>
          )}

          {/* Date and Recurrence */}
          <AnimatedView
            from={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: 'timing', duration: 500, delay: 450 }}
            className="px-6 py-4"
          >
            <Card padding="md">
              <Text className="text-lg font-semibold text-gray-900 mb-4">
                Data e Recorrência
              </Text>

              <View className="space-y-4">
                {/* Date Selection for ON_DATE tasks */}
                <Controller
                  control={control}
                  name="date"
                  render={({ field: { onChange, value } }) => {
                    const taskType = useWatch({ control, name: 'type' });

                    if (taskType === 'ON_DATE') {
                      return (
                        <View>
                          <Text className="text-sm font-medium text-gray-700 mb-2">
                            Data de Vencimento *
                          </Text>
                          <DatePicker
                            value={
                              value ? new Date(value as string) : undefined
                            }
                            onChange={date => onChange(date.toISOString())}
                            mode="date"
                            placeholder="Selecionar data"
                            minimumDate={new Date()}
                            {...(errors.date?.message && {
                              error: errors.date.message,
                            })}
                          />
                          <FieldErrors
                            errors={getFieldErrors(apiErrors, 'date')}
                          />
                        </View>
                      );
                    }
                    return <View />;
                  }}
                />

                {/* Recurrence Pattern for RECURRING tasks */}
                <Controller
                  control={control}
                  name="recurrence"
                  render={({ field: { onChange, value } }) => {
                    const taskType = useWatch({ control, name: 'type' });

                    if (taskType === 'RECURRING') {
                      return (
                        <View>
                          <Text className="text-sm font-medium text-gray-700 mb-2">
                            Padrão de Recorrência *
                          </Text>
                          <RecurrencePattern
                            value={
                              (value as any) || {
                                freq: 'weekly',
                                interval: 1,
                                byWeekDay: [],
                              }
                            }
                            onChange={onChange}
                          />
                          <FieldErrors
                            errors={getFieldErrors(apiErrors, 'recurrence')}
                          />
                        </View>
                      );
                    }
                    return <View />;
                  }}
                />
              </View>
            </Card>
          </AnimatedView>

          {/* Attachments */}
          <AnimatedView
            from={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: 'timing', duration: 500, delay: 480 }}
            className="px-6 py-4"
          >
            <Card padding="md">
              <Text className="text-lg font-semibold text-gray-900 mb-4">
                Anexos
              </Text>
              <Text className="text-sm text-gray-600 mb-4">
                Adicione arquivos relacionados à tarefa (opcional)
              </Text>
              <AttachmentUpload
                taskId="temp" // Will be updated after task creation
                onUploadComplete={attachment => {
                  setAttachments(prev => [...prev, attachment]);
                }}
              />
              {attachments.length > 0 && (
                <View className="mt-4">
                  <Text className="text-sm font-medium text-gray-700 mb-2">
                    Anexos selecionados ({attachments.length})
                  </Text>
                  {attachments.map((attachment, index) => (
                    <View
                      key={index}
                      className="flex-row items-center justify-between p-2 bg-gray-50 rounded-lg mb-2"
                    >
                      <Text className="flex-1 text-sm text-gray-700">
                        {attachment.name || `Anexo ${index + 1}`}
                      </Text>
                      <TouchableOpacity
                        onPress={() =>
                          setAttachments(prev =>
                            prev.filter((_, i) => i !== index)
                          )
                        }
                        className="ml-2"
                      >
                        <Text className="text-red-500 text-sm">Remover</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}
            </Card>
          </AnimatedView>

          {/* Tags */}
          {tags && tags.length > 0 && (
            <AnimatedView
              from={{ opacity: 0, translateY: 20 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ type: 'timing', duration: 500, delay: 500 }}
              className="px-6 py-4"
            >
              <Card padding="md">
                <Text className="text-lg font-semibold text-gray-900 mb-4">
                  Tags
                </Text>
                <View className="flex-row flex-wrap">
                  {tags.map(tag => {
                    const isSelected = selectedTags.includes(tag.id);

                    return (
                      <TouchableOpacity
                        key={tag.id}
                        onPress={() => toggleTag(tag.id)}
                        className={`px-3 py-2 rounded-full mr-2 mb-2 border ${
                          isSelected
                            ? 'bg-blue-50 border-blue-500'
                            : 'bg-gray-50 border-gray-300'
                        }`}
                        activeOpacity={0.7}
                      >
                        <Text
                          className={`text-sm font-medium ${
                            isSelected ? 'text-blue-600' : 'text-gray-600'
                          }`}
                        >
                          {tag.name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </Card>
            </AnimatedView>
          )}
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}
