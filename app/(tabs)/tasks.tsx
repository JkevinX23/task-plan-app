import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { router } from 'expo-router';
import { AnimatedView } from '@/components/ui';
import {
  Plus,
  Search,
  CheckSquare,
  Calendar,
  User,
  AlertTriangle,
} from 'lucide-react-native';

import { EmptyState } from '@/components/ui';
import { TaskListSkeleton } from '@/components/ui/Skeleton';
import AnimatedPullToRefresh from '@/components/ui/AnimatedPullToRefresh';
import SwipeableTaskCard from '@/components/features/SwipeableTaskCard';
import { useQueryClient } from '@tanstack/react-query';
import { Alert } from 'react-native';
import { useAuthStore } from '@/store/authStore';
import { useTasks } from '@/queries';

type TaskFilter = 'all' | 'today' | 'mine' | 'overdue';

export default function TasksScreen() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [activeFilter, setActiveFilter] = useState<TaskFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  // Queries baseadas no filtro ativo
  const taskHooks = useTasks();
  const houseId = user?.houseId;
  const completeTask = taskHooks.useCompleteTask();
  const { data: allTasks, isLoading: allLoading } = taskHooks.useTasksList(
    houseId || ''
  );
  const { data: todayTasks, isLoading: todayLoading } = taskHooks.useTodayTasks(
    houseId || ''
  );
  const { data: myTasks, isLoading: myLoading } = taskHooks.useMyTasks();
  const { data: overdueTasks, isLoading: overdueLoading } =
    taskHooks.useOverdueTasks(houseId || '');

  // Dados baseados no filtro ativo
  const tasks = useMemo(() => {
    switch (activeFilter) {
      case 'today':
        return todayTasks || [];
      case 'mine':
        return myTasks || [];
      case 'overdue':
        return overdueTasks || [];
      default:
        // Handle both array and object with tasks property
        if (Array.isArray(allTasks)) {
          return allTasks;
        }
        return allTasks?.tasks || [];
    }
  }, [activeFilter, allTasks, todayTasks, myTasks, overdueTasks]);

  // Filtrar por busca
  const filteredTasks = useMemo(() => {
    if (!searchQuery.trim()) return tasks;

    // Ensure tasks is an array
    const tasksArray = Array.isArray(tasks) ? tasks : [];

    return tasksArray.filter(
      (task: any) =>
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [tasks, searchQuery]);

  const isLoading = allLoading || todayLoading || myLoading || overdueLoading;

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['tasks'] }),
        queryClient.invalidateQueries({ queryKey: ['house'] }),
        queryClient.invalidateQueries({ queryKey: ['user'] }),
        queryClient.invalidateQueries({ queryKey: ['stats'] }),
      ]);
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleTaskPress = (taskId: string) => {
    router.push(`/tasks/${taskId}`);
  };

  const handleCreateTask = () => {
    router.push('/tasks/create');
  };

  const handleCompleteTask = async (taskId: string) => {
    try {
      await completeTask.mutateAsync({ taskId });
    } catch (error) {
      console.error('Failed to complete task:', error);
    }
  };

  const handleEditTask = (taskId: string) => {
    router.push(`/tasks/${taskId}/edit`);
  };

  const handleDeleteTask = (taskId: string) => {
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
              await taskHooks.useDeleteTask().mutateAsync(taskId);
              Alert.alert('Sucesso', 'Tarefa excluída com sucesso!');
            } catch (error) {
              console.error('Delete task error:', error);
              Alert.alert('Erro', 'Falha ao excluir tarefa');
            }
          },
        },
      ]
    );
  };

  const filterButtons = [
    { key: 'all' as TaskFilter, label: 'Todas', icon: CheckSquare },
    { key: 'today' as TaskFilter, label: 'Hoje', icon: Calendar },
    { key: 'mine' as TaskFilter, label: 'Minhas', icon: User },
    { key: 'overdue' as TaskFilter, label: 'Atrasadas', icon: AlertTriangle },
  ];

  if (isLoading) {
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
            <Text className="text-2xl font-bold text-gray-900">Tarefas</Text>
          </View>
        </AnimatedView>

        {/* Skeleton Loading */}
        <TaskListSkeleton count={5} className="px-6 py-4" />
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
          <Text className="text-2xl font-bold text-gray-900">Tarefas</Text>
          <TouchableOpacity
            onPress={handleCreateTask}
            className="w-10 h-10 bg-blue-600 rounded-full items-center justify-center"
            activeOpacity={0.8}
          >
            <Plus size={20} />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View className="flex-row items-center bg-gray-100 rounded-lg px-3 py-2 mb-4">
          <Search size={20} />
          <TextInput
            placeholder="Buscar tarefas..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            className="flex-1 text-gray-900"
            placeholderTextColor="#6b7280"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              className="ml-2"
              activeOpacity={0.7}
            >
              <Text className="text-gray-500 text-lg">×</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Filter Tabs */}
        <View className="flex-row space-x-2">
          {filterButtons.map(filter => {
            const Icon = filter.icon;
            const isActive = activeFilter === filter.key;

            return (
              <TouchableOpacity
                key={filter.key}
                onPress={() => setActiveFilter(filter.key)}
                className={`flex-row items-center px-3 py-2 rounded-full ${
                  isActive ? 'bg-blue-600' : 'bg-gray-200'
                }`}
                activeOpacity={0.7}
              >
                <Icon size={16} />
                <Text
                  className={`text-sm font-medium ${
                    isActive ? 'text-white' : 'text-gray-600'
                  }`}
                >
                  {filter.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </AnimatedView>

      {/* Tasks List */}
      {Array.isArray(filteredTasks) && filteredTasks.length > 0 ? (
        <AnimatedPullToRefresh
          refreshing={refreshing}
          onRefresh={onRefresh}
          threshold={80}
        >
          <FlatList
            data={filteredTasks}
            keyExtractor={item => item.id}
            renderItem={({ item, index }) => (
              <AnimatedView
                from={{ opacity: 0, translateY: 20 }}
                animate={{ opacity: 1, translateY: 0 }}
                transition={{
                  type: 'timing',
                  duration: 300,
                  delay: index * 50,
                }}
                className="px-6 py-2"
              >
                <SwipeableTaskCard
                  task={item}
                  onPress={() => handleTaskPress(item.id)}
                  onComplete={() => handleCompleteTask(item.id)}
                  onSwipeComplete={() => handleCompleteTask(item.id)}
                  onEdit={() => handleEditTask(item.id)}
                  onSwipeEdit={() => handleEditTask(item.id)}
                  onDelete={() => handleDeleteTask(item.id)}
                  onSwipeDelete={() => handleDeleteTask(item.id)}
                  enableSwipe={true}
                  swipeThreshold={100}
                />
              </AnimatedView>
            )}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 100 }}
          />
        </AnimatedPullToRefresh>
      ) : (
        <View className="flex-1 items-center justify-center px-6">
          <EmptyState
            icon={<CheckSquare size={64} />}
            title={
              searchQuery
                ? 'Nenhuma tarefa encontrada'
                : activeFilter === 'today'
                  ? 'Nenhuma tarefa hoje'
                  : activeFilter === 'mine'
                    ? 'Você não tem tarefas'
                    : activeFilter === 'overdue'
                      ? 'Nenhuma tarefa atrasada'
                      : 'Nenhuma tarefa encontrada'
            }
            description={
              searchQuery
                ? 'Tente ajustar sua busca'
                : activeFilter === 'today'
                  ? 'Você não tem tarefas agendadas para hoje'
                  : activeFilter === 'mine'
                    ? 'Você não foi atribuído a nenhuma tarefa'
                    : activeFilter === 'overdue'
                      ? 'Ótimo! Você está em dia com suas tarefas'
                      : 'Crie sua primeira tarefa para começar'
            }
            {...(!searchQuery && {
              action: {
                title: 'Criar tarefa',
                onPress: handleCreateTask,
              },
            })}
          />
        </View>
      )}

      {/* FAB */}
      <AnimatedView
        from={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'timing', duration: 500, delay: 600 }}
        className="absolute bottom-6 right-6"
      >
        <TouchableOpacity
          onPress={handleCreateTask}
          className="w-14 h-14 bg-blue-600 rounded-full items-center justify-center shadow-lg"
          activeOpacity={0.8}
        >
          <Plus size={24} />
        </TouchableOpacity>
      </AnimatedView>
    </View>
  );
}
