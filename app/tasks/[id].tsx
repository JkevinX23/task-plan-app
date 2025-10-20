import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Share,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { AnimatedView } from '@/components/ui';
import {
  ArrowLeft,
  Edit,
  Clock,
  Share as ShareIcon,
} from 'lucide-react-native';

import {
  Card,
  Button,
  Spinner,
  EmptyState,
  AttachmentUpload,
  AttachmentList,
} from '@/components/ui';
import {
  PriorityBadge,
  MemberAvatar,
  RecurrenceIcon,
} from '@/components/features';
import { useTasks } from '@/queries/useTasks';
import { useAuthStore } from '@/store/authStore';

export default function TaskDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuthStore();
  const [isCompleting, setIsCompleting] = useState(false);

  const taskHooks = useTasks();
  const { data: task, isLoading, error } = taskHooks.useTask(id);
  const { data: history } = taskHooks.useTaskHistory(id);
  const completeTask = taskHooks.useCompleteTask();
  const deleteTask = taskHooks.useDeleteTask();

  const handleComplete = async () => {
    if (!task) return;

    try {
      setIsCompleting(true);
      await completeTask.mutateAsync({ taskId: task.id });
      Alert.alert('Sucesso', 'Tarefa marcada como concluída!');
    } catch (error) {
      console.error('Complete task error:', error);
      Alert.alert('Erro', 'Falha ao completar tarefa. Tente novamente.');
    } finally {
      setIsCompleting(false);
    }
  };

  const handleDelete = async () => {
    Alert.alert(
      'Excluir tarefa',
      'Tem certeza que deseja excluir esta tarefa? Esta ação não pode ser desfeita.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteTask.mutateAsync(id);
              Alert.alert('Sucesso', 'Tarefa excluída com sucesso!');
              router.back();
            } catch (error) {
              console.error('Delete task error:', error);
              Alert.alert('Erro', 'Falha ao excluir tarefa. Tente novamente.');
            }
          },
        },
      ]
    );
  };

  const handleShare = async () => {
    if (!task) return;

    try {
      await Share.share({
        message: `Tarefa: ${task.title}\n${task.description || ''}`,
        title: task.title,
      });
    } catch (error) {
      console.error('Share error:', error);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const isOverdue = () => {
    if (!task?.nextExecutionAt) return false;
    return new Date(task.nextExecutionAt) < new Date();
  };

  const isCompleted = () => {
    return !task?.active;
  };

  if (isLoading) {
    return (
      <View className="flex-1 bg-gray-50 items-center justify-center">
        <Spinner size="lg" />
        <Text className="text-gray-600 mt-4">Carregando tarefa...</Text>
      </View>
    );
  }

  if (error || !task) {
    return (
      <View className="flex-1 bg-gray-50">
        <View className="bg-white px-6 pt-16 pb-4 shadow-sm">
          <TouchableOpacity
            onPress={() => router.back()}
            className="mb-4"
            activeOpacity={0.7}
          >
            <ArrowLeft size={24} className="text-gray-600" />
          </TouchableOpacity>
        </View>
        <View className="flex-1 items-center justify-center px-6">
          <EmptyState
            icon={<Clock size={64} />}
            title="Tarefa não encontrada"
            description="Esta tarefa não existe ou você não tem permissão para visualizá-la."
            action={{
              title: 'Voltar',
              onPress: () => router.back(),
            }}
          />
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <AnimatedView
        from={{ opacity: 0, translateY: -20 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: 'timing', duration: 500 }}
        className="bg-white px-6 pt-16 pb-4 shadow-sm"
      >
        <View className="flex-row items-center justify-between mb-4">
          <TouchableOpacity
            onPress={() => router.back()}
            className="mr-4"
            activeOpacity={0.7}
          >
            <ArrowLeft size={24} className="text-gray-600" />
          </TouchableOpacity>
          <View className="flex-1">
            <Text className="text-xl font-bold text-gray-900" numberOfLines={2}>
              {task.title}
            </Text>
          </View>
          <View className="flex-row space-x-2">
            <TouchableOpacity
              onPress={handleShare}
              className="p-2"
              activeOpacity={0.7}
            >
              <ShareIcon size={20} className="text-gray-600" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push(`/tasks/${task.id}/edit`)}
              className="p-2"
              activeOpacity={0.7}
            >
              <Edit size={20} className="text-gray-600" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Status and Priority */}
        <View className="flex-row items-center space-x-3">
          <PriorityBadge
            priority={task.priority as 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'}
            size="sm"
          />
          {isCompleted() && (
            <View className="bg-green-100 px-2 py-1 rounded-full">
              <Text className="text-green-800 text-xs font-medium">
                Concluída
              </Text>
            </View>
          )}
          {isOverdue() && !isCompleted() && (
            <View className="bg-red-100 px-2 py-1 rounded-full">
              <Text className="text-red-800 text-xs font-medium">Atrasada</Text>
            </View>
          )}
        </View>
      </AnimatedView>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Description */}
        {task.description && (
          <AnimatedView
            from={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: 'timing', duration: 500, delay: 200 }}
            className="px-6 py-4"
          >
            <Card padding="md">
              <Text className="text-gray-900 text-base leading-6">
                {task.description}
              </Text>
            </Card>
          </AnimatedView>
        )}

        {/* Task Details */}
        <AnimatedView
          from={{ opacity: 0, translateY: 20 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 500, delay: 300 }}
          className="px-6 py-4"
        >
          <Card padding="md">
            <View className="space-y-4">
              {/* Type and Recurrence */}
              <View className="flex-row items-center justify-between">
                <Text className="text-gray-600 font-medium">Tipo:</Text>
                <View className="flex-row items-center">
                  <RecurrenceIcon
                    type={task.type as 'RECURRING' | 'NO_DEADLINE' | 'ONE_TIME'}
                    size="sm"
                  />
                </View>
              </View>

              {/* Next Execution */}
              {task.nextExecutionAt && (
                <View className="flex-row items-center justify-between">
                  <Text className="text-gray-600 font-medium">
                    Próxima execução:
                  </Text>
                  <Text className="text-gray-900">
                    {formatDate(task.nextExecutionAt)}
                  </Text>
                </View>
              )}

              {/* Created At */}
              <View className="flex-row items-center justify-between">
                <Text className="text-gray-600 font-medium">Criada em:</Text>
                <Text className="text-gray-900">
                  {formatDate(task.createdAt)}
                </Text>
              </View>
            </View>
          </Card>
        </AnimatedView>

        {/* Assignments */}
        {task.assignments && task.assignments.length > 0 && (
          <AnimatedView
            from={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: 'timing', duration: 500, delay: 400 }}
            className="px-6 py-4"
          >
            <Card padding="md">
              <Text className="text-gray-900 font-semibold mb-3">
                Responsáveis ({task.assignments.length})
              </Text>
              <View className="space-y-2">
                {task.assignments.map((assignment, index) => (
                  <View
                    key={assignment.id}
                    className="flex-row items-center justify-between"
                  >
                    <View className="flex-row items-center flex-1">
                      {assignment.user && (
                        <MemberAvatar
                          user={assignment.user}
                          size="sm"
                          showName={true}
                          isCurrentUser={assignment.user.id === user?.id}
                        />
                      )}
                    </View>
                    <Text className="text-gray-500 text-sm">#{index + 1}</Text>
                  </View>
                ))}
              </View>
            </Card>
          </AnimatedView>
        )}

        {/* Tags */}
        {task.tags && task.tags.length > 0 && (
          <AnimatedView
            from={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: 'timing', duration: 500, delay: 500 }}
            className="px-6 py-4"
          >
            <Card padding="md">
              <Text className="text-gray-900 font-semibold mb-3">
                Tags ({task.tags.length})
              </Text>
              <View className="flex-row flex-wrap">
                {task.tags.map(tag => (
                  <View
                    key={tag.tagId}
                    className="bg-gray-100 px-2 py-1 rounded-full mr-2 mb-2"
                  >
                    <Text className="text-gray-700 text-sm">
                      {tag.tag?.name || 'Tag'}
                    </Text>
                  </View>
                ))}
              </View>
            </Card>
          </AnimatedView>
        )}

        {/* Attachments */}
        <AnimatedView
          from={{ opacity: 0, translateY: 20 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 500, delay: 550 }}
          className="px-6 py-4"
        >
          <AttachmentUpload taskId={id} />
        </AnimatedView>

        <AnimatedView
          from={{ opacity: 0, translateY: 20 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 500, delay: 600 }}
          className="px-6 py-4"
        >
          <AttachmentList taskId={id} />
        </AnimatedView>

        {/* History */}
        {history && history.length > 0 && (
          <AnimatedView
            from={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: 'timing', duration: 500, delay: 650 }}
            className="px-6 py-4"
          >
            <Card padding="md">
              <Text className="text-gray-900 font-semibold mb-3">
                Histórico ({history.length})
              </Text>
              <View className="space-y-3">
                {history.slice(0, 5).map(entry => (
                  <View
                    key={entry.id}
                    className="flex-row items-center justify-between"
                  >
                    <View className="flex-row items-center flex-1">
                      <View className="flex-row items-center">
                        <View className="w-8 h-8 bg-gray-300 rounded-full mr-3" />
                        <Text className="text-gray-900 font-medium">
                          {entry.userName}
                        </Text>
                      </View>
                    </View>
                    <Text className="text-gray-500 text-sm">
                      {formatDate(entry.doneAt)}
                    </Text>
                  </View>
                ))}
                {history.length > 5 && (
                  <Text className="text-gray-500 text-sm text-center">
                    +{history.length - 5} mais
                  </Text>
                )}
              </View>
            </Card>
          </AnimatedView>
        )}
      </ScrollView>

      {/* Actions */}
      {!isCompleted() && (
        <AnimatedView
          from={{ opacity: 0, translateY: 20 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 500, delay: 700 }}
          className="absolute bottom-6 left-6 right-6"
        >
          <View className="space-y-3">
            <View className="flex-row space-x-3">
              <Button
                onPress={() => router.push(`/tasks/${id}/edit`)}
                variant="secondary"
                size="lg"
                title="Editar"
              />

              <Button
                onPress={handleComplete}
                variant="primary"
                size="lg"
                disabled={isCompleting}
                title={
                  isCompleting ? 'Completando...' : 'Marcar como concluída'
                }
              />
            </View>

            <Button
              onPress={handleDelete}
              variant="danger"
              size="lg"
              disabled={deleteTask.isPending}
              title={deleteTask.isPending ? 'Excluindo...' : 'Excluir Tarefa'}
            />
          </View>
        </AnimatedView>
      )}
    </View>
  );
}
