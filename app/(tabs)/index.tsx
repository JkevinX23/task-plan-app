import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { AnimatedView } from '@/components/ui';
import {
  Plus,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
} from 'lucide-react-native';

import { Card, Spinner, EmptyState } from '@/components/ui';
import { useQueryClient } from '@tanstack/react-query';
import { useTasks } from '@/queries/useTasks';
import { useHouse as useHouseHooks } from '@/queries/useHouse';
import { useAuthStore } from '@/store/authStore';

export default function HomeScreen() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = React.useState(false);

  // Queries
  const { useHouse } = useHouseHooks();
  const taskHooks = useTasks();

  const houseId = user?.houseId;
  const { data: house, isLoading: houseLoading } = useHouse(houseId || '');
  const { data: todayTasks, isLoading: todayLoading } = taskHooks.useTodayTasks(
    houseId || ''
  );
  const { data: overdueTasks, isLoading: overdueLoading } =
    taskHooks.useOverdueTasks(houseId || '');
  const { data: stats, isLoading: statsLoading } = taskHooks.useTaskStats(
    houseId || ''
  );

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

  const isLoading =
    houseLoading || todayLoading || overdueLoading || statsLoading;

  if (isLoading) {
    return (
      <View className="flex-1 bg-gray-50 items-center justify-center">
        <Spinner size="lg" />
        <Text className="text-gray-600 mt-4">Carregando...</Text>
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
        className="bg-white px-6 pt-16 pb-6 shadow-sm"
      >
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-2xl font-bold text-gray-900">
              Olá, {user?.name?.split(' ')[0]}!
            </Text>
            <Text className="text-gray-600 mt-1">
              {house?.name || 'Sua casa'}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push('/profile')}
            className="w-10 h-10 bg-blue-100 rounded-full items-center justify-center"
          >
            <Text className="text-blue-600 font-semibold text-lg">
              {user?.name?.charAt(0)?.toUpperCase()}
            </Text>
          </TouchableOpacity>
        </View>
      </AnimatedView>

      <ScrollView
        className="flex-1"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Stats Cards */}
        <AnimatedView
          from={{ opacity: 0, translateY: 20 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 500, delay: 200 }}
          className="px-6 py-6"
        >
          <View className="flex-row flex-wrap -mx-2">
            {/* Today Tasks */}
            <View className="w-1/2 px-2 mb-4">
              <Card>
                <View className="flex-row items-center">
                  <Calendar size={24} />
                  <View>
                    <Text className="text-2xl font-bold text-blue-900">
                      {todayTasks?.length || 0}
                    </Text>
                    <Text className="text-blue-700 text-sm">Hoje</Text>
                  </View>
                </View>
              </Card>
            </View>

            {/* Overdue Tasks */}
            <View className="w-1/2 px-2 mb-4">
              <Card>
                <View className="flex-row items-center">
                  <AlertTriangle size={24} />
                  <View>
                    <Text className="text-2xl font-bold text-red-900">
                      {overdueTasks?.length || 0}
                    </Text>
                    <Text className="text-red-700 text-sm">Atrasadas</Text>
                  </View>
                </View>
              </Card>
            </View>

            {/* Completed This Week */}
            <View className="w-1/2 px-2 mb-4">
              <Card>
                <View className="flex-row items-center">
                  <CheckCircle size={24} />
                  <View>
                    <Text className="text-2xl font-bold text-green-900">
                      {stats?.completed || 0}
                    </Text>
                    <Text className="text-green-700 text-sm">Concluídas</Text>
                  </View>
                </View>
              </Card>
            </View>

            {/* Pending Tasks */}
            <View className="w-1/2 px-2 mb-4">
              <Card>
                <View className="flex-row items-center">
                  <Clock size={24} />
                  <View>
                    <Text className="text-2xl font-bold text-yellow-900">
                      {stats?.pending || 0}
                    </Text>
                    <Text className="text-yellow-700 text-sm">Pendentes</Text>
                  </View>
                </View>
              </Card>
            </View>
          </View>
        </AnimatedView>

        {/* Today's Tasks */}
        <AnimatedView
          from={{ opacity: 0, translateY: 20 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: 'timing', duration: 500, delay: 400 }}
          className="px-6 pb-6"
        >
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-xl font-bold text-gray-900">
              Tarefas de hoje
            </Text>
            <TouchableOpacity
              onPress={() => router.push('/tasks')}
              className="text-blue-600 font-semibold"
            >
              <Text className="text-blue-600 font-semibold">Ver todas</Text>
            </TouchableOpacity>
          </View>

          {todayTasks && todayTasks.length > 0 ? (
            <View className="space-y-3">
              {todayTasks.slice(0, 3).map((task, index) => (
                <AnimatedView
                  key={task.id}
                  from={{ opacity: 0, translateX: -20 }}
                  animate={{ opacity: 1, translateX: 0 }}
                  transition={{
                    type: 'timing',
                    duration: 300,
                    delay: 500 + index * 100,
                  }}
                >
                  <Card>
                    <View className="flex-row items-center justify-between">
                      <View className="flex-1">
                        <Text className="font-semibold text-gray-900 mb-1">
                          {task.title}
                        </Text>
                        <Text className="text-gray-600 text-sm">
                          {task.description || 'Sem descrição'}
                        </Text>
                      </View>
                      <View className="ml-4">
                        <View
                          className={`w-3 h-3 rounded-full ${
                            task.priority === 'HIGH' ||
                            task.priority === 'URGENT'
                              ? 'bg-red-500'
                              : task.priority === 'MEDIUM'
                                ? 'bg-yellow-500'
                                : 'bg-green-500'
                          }`}
                        />
                      </View>
                    </View>
                  </Card>
                </AnimatedView>
              ))}
            </View>
          ) : (
            <EmptyState
              icon={<Calendar size={48} />}
              title="Nenhuma tarefa hoje"
              description="Você não tem tarefas agendadas para hoje. Que tal criar uma?"
              action={{
                title: 'Criar tarefa',
                onPress: () => router.push('/tasks/create'),
              }}
            />
          )}
        </AnimatedView>
      </ScrollView>

      {/* FAB */}
      <AnimatedView
        from={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'timing', duration: 500, delay: 600 }}
        className="absolute bottom-6 right-6"
      >
        <TouchableOpacity
          onPress={() => router.push('/tasks/create')}
          className="w-14 h-14 bg-blue-600 rounded-full items-center justify-center shadow-lg"
          activeOpacity={0.8}
        >
          <Plus size={24} />
        </TouchableOpacity>
      </AnimatedView>
    </View>
  );
}
