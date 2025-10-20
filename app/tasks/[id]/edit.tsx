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
import { useLocalSearchParams, router } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { Check } from 'lucide-react-native';
import { useTasks } from '@/queries/useTasks';
import { useHouse } from '@/queries/useHouse';
import { TaskType } from '@/models/types';
import { TaskSchema } from '@/models/schemas';
import { useAuthStore } from '@/store/authStore';
import {
  DatePicker,
  RecurrencePattern,
  RecurrencePatternType,
} from '@/components/ui';

export default function EditTaskScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  const taskHooks = useTasks();
  const houseHooks = useHouse();

  const { data: task, isLoading: taskLoading } = taskHooks.useTask(id!);
  const { data: house } = houseHooks.useHouse(user?.houseId || '');
  const { data: houseMembers } = houseHooks.useHouseMembers(
    user?.houseId || ''
  );

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: TaskType.RECURRING,
    recurrence: {
      freq: 'weekly' as const,
      interval: 1,
      byWeekDay: [] as number[],
    } as RecurrencePatternType,
    date: '' as string | undefined,
    userIds: [] as string[],
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Update form when task data loads
  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title,
        description: task.description || '',
        type: task.type as TaskType,
        recurrence: (task.recurrence as any) || {
          frequency: 'weekly',
          interval: 1,
          byWeekDay: [],
        },
        date: task.date || '',
        userIds: task.assignments?.map((a: any) => a.userId) || [],
      });
    }
  }, [task]);

  const updateTaskMutation = taskHooks.useUpdateTask();

  const handleSubmit = async () => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Título é obrigatório';
    }

    if (formData.type === TaskType.ON_DATE && !formData.date) {
      newErrors.date = 'Data é obrigatória para tarefas com prazo';
    }

    if (formData.userIds.length === 0) {
      newErrors.userIds = 'Selecione pelo menos um responsável';
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      try {
        const validatedData = TaskSchema.parse({
          ...formData,
          houseId: house?.id,
        });

        await updateTaskMutation.mutateAsync({
          taskId: id!,
          data: validatedData,
        });

        queryClient.invalidateQueries({ queryKey: ['tasks'] });
        queryClient.invalidateQueries({ queryKey: ['task', id] });
        Alert.alert('Sucesso', 'Tarefa atualizada com sucesso!');
        router.back();
      } catch (error: any) {
        console.error('Error updating task:', error);
        Alert.alert('Erro', 'Falha ao atualizar tarefa. Tente novamente.');
      }
    }
  };

  const toggleUserSelection = (userId: string) => {
    setFormData(prev => ({
      ...prev,
      userIds: prev.userIds.includes(userId)
        ? prev.userIds.filter(id => id !== userId)
        : [...prev.userIds, userId],
    }));
  };

  if (taskLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text className="mt-4 text-gray-600">Carregando tarefa...</Text>
      </View>
    );
  }

  if (!task) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <Text className="text-gray-600">Tarefa não encontrada</Text>
        <TouchableOpacity
          onPress={() => router.back()}
          className="mt-4 px-6 py-3 bg-blue-500 rounded-lg"
        >
          <Text className="text-white font-semibold">Voltar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-gray-50">
      <View className="p-6">
        <View className="mb-6">
          <Text className="text-2xl font-bold text-gray-900 mb-2">
            Editar Tarefa
          </Text>
          <Text className="text-gray-600">Atualize os detalhes da tarefa</Text>
        </View>

        {/* Título */}
        <View className="mb-4">
          <Text className="text-sm font-medium text-gray-700 mb-2">
            Título *
          </Text>
          <TextInput
            value={formData.title}
            onChangeText={text =>
              setFormData(prev => ({ ...prev, title: text }))
            }
            placeholder="Digite o título da tarefa"
            className="bg-white border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
            style={{ borderColor: errors.title ? '#EF4444' : '#D1D5DB' }}
          />
          {errors.title && (
            <Text className="text-red-500 text-sm mt-1">{errors.title}</Text>
          )}
        </View>

        {/* Descrição */}
        <View className="mb-4">
          <Text className="text-sm font-medium text-gray-700 mb-2">
            Descrição
          </Text>
          <TextInput
            value={formData.description}
            onChangeText={text =>
              setFormData(prev => ({ ...prev, description: text }))
            }
            placeholder="Digite a descrição da tarefa"
            multiline
            numberOfLines={3}
            className="bg-white border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
          />
        </View>

        {/* Tipo de Tarefa */}
        <View className="mb-4">
          <Text className="text-sm font-medium text-gray-700 mb-2">
            Tipo de Tarefa
          </Text>
          <View className="flex-row space-x-2">
            {Object.values(TaskType).map((type: TaskType) => (
              <TouchableOpacity
                key={type}
                onPress={() => setFormData(prev => ({ ...prev, type }))}
                className={`flex-1 py-3 px-4 rounded-lg border ${
                  formData.type === type
                    ? 'bg-blue-500 border-blue-500'
                    : 'bg-white border-gray-300'
                }`}
              >
                <Text
                  className={`text-center font-medium ${
                    formData.type === type ? 'text-white' : 'text-gray-700'
                  }`}
                >
                  {type === TaskType.RECURRING
                    ? 'Recorrente'
                    : type === TaskType.ON_DATE
                      ? 'Com Prazo'
                      : 'Sem Prazo'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Data (para tarefas com prazo) */}
        {formData.type === TaskType.ON_DATE && (
          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-2">
              Data de Vencimento *
            </Text>
            <DatePicker
              value={formData.date ? new Date(formData.date) : undefined}
              onChange={date =>
                setFormData(prev => ({
                  ...prev,
                  date: date.toISOString().split('T')[0],
                }))
              }
              mode="date"
              placeholder="Selecionar data"
              minimumDate={new Date()}
            />
            {errors.date && (
              <Text className="text-red-500 text-sm mt-1">{errors.date}</Text>
            )}
          </View>
        )}

        {/* Recorrência (para tarefas recorrentes) */}
        {formData.type === TaskType.RECURRING && (
          <View className="mb-4">
            <Text className="text-sm font-medium text-gray-700 mb-2">
              Padrão de Recorrência
            </Text>
            <RecurrencePattern
              value={formData.recurrence}
              onChange={pattern =>
                setFormData(prev => ({
                  ...prev,
                  recurrence: pattern as RecurrencePatternType,
                }))
              }
            />
          </View>
        )}

        {/* Responsáveis */}
        <View className="mb-6">
          <Text className="text-sm font-medium text-gray-700 mb-2">
            Responsáveis *
          </Text>
          {houseMembers?.map((user: any) => (
            <TouchableOpacity
              key={user.id}
              onPress={() => toggleUserSelection(user.id)}
              className={`flex-row items-center py-3 px-4 rounded-lg border mb-2 ${
                formData.userIds.includes(user.id)
                  ? 'bg-blue-50 border-blue-300'
                  : 'bg-white border-gray-300'
              }`}
            >
              <View
                className={`w-6 h-6 rounded-full border-2 mr-3 justify-center items-center ${
                  formData.userIds.includes(user.id)
                    ? 'bg-blue-500 border-blue-500'
                    : 'border-gray-300'
                }`}
              >
                {formData.userIds.includes(user.id) && (
                  <Check size={16} color="white" />
                )}
              </View>
              <View className="flex-1">
                <Text className="font-medium text-gray-900">{user.name}</Text>
                <Text className="text-sm text-gray-500">{user.email}</Text>
              </View>
            </TouchableOpacity>
          ))}
          {errors.userIds && (
            <Text className="text-red-500 text-sm mt-1">{errors.userIds}</Text>
          )}
        </View>

        {/* Botões */}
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
            disabled={updateTaskMutation.isPending}
            className="flex-1 py-3 px-4 bg-blue-500 rounded-lg"
          >
            {updateTaskMutation.isPending ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <Text className="text-center font-semibold text-white">
                Salvar
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}
