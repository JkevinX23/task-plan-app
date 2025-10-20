import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { tasksApi } from '@/api/endpoints';
import { QUERY_KEYS } from '@/constants';
import { offlineQueueService } from '@/services/offlineQueue';
import { connectivityService } from '@/services/connectivity';
import type {
  CreateTaskRequest,
  UpdateTaskRequest,
  CompleteTaskRequest,
  ReassignTaskRequest,
  TaskFilters,
  PaginationParams,
  Task,
} from '@/models/schemas';

/**
 * Tasks React Query hooks
 * Handles task CRUD operations, completion, and management
 */
export const useTasks = () => {
  const queryClient = useQueryClient();

  /**
   * Get tasks with filters and pagination
   */
  const useTasksList = (
    houseId: string,
    filters?: TaskFilters,
    pagination?: PaginationParams
  ) => {
    return useQuery({
      queryKey: [QUERY_KEYS.TASKS, houseId, filters, pagination],
      queryFn: () => tasksApi.getTasks(houseId, filters, pagination),
      enabled: !!houseId,
      staleTime: 2 * 60 * 1000, // 2 minutes
    });
  };

  /**
   * Get single task by ID
   */
  const useTask = (taskId: string) => {
    return useQuery({
      queryKey: [QUERY_KEYS.TASK, taskId],
      queryFn: () => tasksApi.getTask(taskId),
      enabled: !!taskId,
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  };

  /**
   * Get user's tasks (assigned to current user)
   */
  const useMyTasks = (
    filters?: Omit<TaskFilters, 'assignedTo'>,
    pagination?: PaginationParams
  ) => {
    return useQuery({
      queryKey: [QUERY_KEYS.MY_TASKS, filters, pagination],
      queryFn: () => tasksApi.getMyTasks(filters, pagination),
      staleTime: 2 * 60 * 1000, // 2 minutes
    });
  };

  /**
   * Get today's tasks
   */
  const useTodayTasks = (houseId: string) => {
    return useQuery({
      queryKey: [QUERY_KEYS.TODAY_TASKS, houseId],
      queryFn: () => tasksApi.getTodayTasks(houseId),
      enabled: !!houseId,
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  };

  /**
   * Get overdue tasks
   */
  const useOverdueTasks = (houseId: string) => {
    return useQuery({
      queryKey: [QUERY_KEYS.OVERDUE_TASKS, houseId],
      queryFn: () => tasksApi.getOverdueTasks(houseId),
      enabled: !!houseId,
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  };

  /**
   * Get task statistics
   */
  const useTaskStats = (houseId: string) => {
    return useQuery({
      queryKey: [QUERY_KEYS.TASK_STATS, houseId],
      queryFn: () => tasksApi.getTaskStats(houseId),
      enabled: !!houseId,
      staleTime: 10 * 60 * 1000, // 10 minutes
    });
  };

  /**
   * Get task history
   */
  const useTaskHistory = (taskId: string) => {
    return useQuery({
      queryKey: [QUERY_KEYS.TASK_HISTORY, taskId],
      queryFn: () => tasksApi.getTaskHistory(taskId),
      enabled: !!taskId,
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  };

  /**
   * Create task mutation
   */
  const useCreateTask = () => {
    return useMutation({
      mutationFn: async ({
        houseId,
        data,
      }: {
        houseId: string;
        data: CreateTaskRequest;
      }) => {
        // Check if offline
        if (!connectivityService.isOnline()) {
          // Add to offline queue
          await offlineQueueService.addAction('CREATE_TASK', { houseId, data });
          throw new Error('Offline - Task queued for sync');
        }

        const newTask = await tasksApi.createTask(houseId, data);
        return { houseId, task: newTask };
      },
      onSuccess: ({ houseId, task }) => {
        // Invalidate tasks list
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.TASKS, houseId],
        });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.MY_TASKS] });
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.TODAY_TASKS, houseId],
        });
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.OVERDUE_TASKS, houseId],
        });
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.TASK_STATS, houseId],
        });

        // Add new task to cache
        queryClient.setQueryData([QUERY_KEYS.TASK, task.id], task);
      },
      onError: error => {
        console.error('Create task failed:', error);
      },
    });
  };

  /**
   * Update task mutation
   */
  const useUpdateTask = () => {
    return useMutation({
      mutationFn: async ({
        taskId,
        data,
      }: {
        taskId: string;
        data: UpdateTaskRequest;
      }) => {
        const updatedTask = await tasksApi.updateTask(taskId, data);
        return updatedTask;
      },
      onSuccess: updatedTask => {
        // Update task in cache
        queryClient.setQueryData(
          [QUERY_KEYS.TASK, updatedTask.id],
          updatedTask
        );

        // Invalidate related queries
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.TASKS] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.MY_TASKS] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.TODAY_TASKS] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.OVERDUE_TASKS] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.TASK_STATS] });
      },
      onError: error => {
        console.error('Update task failed:', error);
      },
    });
  };

  /**
   * Delete task mutation
   */
  const useDeleteTask = () => {
    return useMutation({
      mutationFn: async (taskId: string) => {
        await tasksApi.deleteTask(taskId);
        return taskId;
      },
      onSuccess: taskId => {
        // Remove task from cache
        queryClient.removeQueries({ queryKey: [QUERY_KEYS.TASK, taskId] });
        queryClient.removeQueries({
          queryKey: [QUERY_KEYS.TASK_HISTORY, taskId],
        });

        // Invalidate related queries
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.TASKS] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.MY_TASKS] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.TODAY_TASKS] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.OVERDUE_TASKS] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.TASK_STATS] });
      },
      onError: error => {
        console.error('Delete task failed:', error);
      },
    });
  };

  /**
   * Complete task mutation with optimistic updates
   */
  const useCompleteTask = () => {
    return useMutation({
      mutationFn: async ({
        taskId,
        data,
      }: {
        taskId: string;
        data?: CompleteTaskRequest;
      }) => {
        // Check if offline
        if (!connectivityService.isOnline()) {
          // Add to offline queue
          await offlineQueueService.addAction('COMPLETE_TASK', {
            taskId,
            data,
          });
          throw new Error('Offline - Task completion queued for sync');
        }

        const completedTask = await tasksApi.completeTask(taskId, data);
        return completedTask;
      },
      onMutate: async ({ taskId }) => {
        // Cancel outgoing refetches
        await queryClient.cancelQueries({
          queryKey: [QUERY_KEYS.TASK, taskId],
        });

        // Snapshot previous values for rollback
        const previousTask = queryClient.getQueryData<Task>([
          QUERY_KEYS.TASK,
          taskId,
        ]);

        // Get all related queries to update optimistically
        const tasksQueries = queryClient.getQueriesData({
          queryKey: [QUERY_KEYS.TASKS],
        });
        const myTasksQueries = queryClient.getQueriesData({
          queryKey: [QUERY_KEYS.MY_TASKS],
        });
        const todayTasksQueries = queryClient.getQueriesData({
          queryKey: [QUERY_KEYS.TODAY_TASKS],
        });
        const overdueTasksQueries = queryClient.getQueriesData({
          queryKey: [QUERY_KEYS.OVERDUE_TASKS],
        });
        const taskStatsQueries = queryClient.getQueriesData({
          queryKey: [QUERY_KEYS.TASK_STATS],
        });

        // Optimistically update task
        if (previousTask) {
          const optimisticTask: Task = {
            ...previousTask,
            nextExecutionAt: new Date().toISOString(),
            active: false, // Task is completed, so it's not active
          };

          queryClient.setQueryData([QUERY_KEYS.TASK, taskId], optimisticTask);

          // Update task in all related lists
          tasksQueries.forEach(([queryKey, data]) => {
            if (data && Array.isArray(data)) {
              const updatedData = data.map((task: Task) =>
                task.id === taskId ? optimisticTask : task
              );
              queryClient.setQueryData(queryKey, updatedData);
            }
          });

          myTasksQueries.forEach(([queryKey, data]) => {
            if (data && Array.isArray(data)) {
              const updatedData = data.map((task: Task) =>
                task.id === taskId ? optimisticTask : task
              );
              queryClient.setQueryData(queryKey, updatedData);
            }
          });

          todayTasksQueries.forEach(([queryKey, data]) => {
            if (data && Array.isArray(data)) {
              const updatedData = data.map((task: Task) =>
                task.id === taskId ? optimisticTask : task
              );
              queryClient.setQueryData(queryKey, updatedData);
            }
          });

          overdueTasksQueries.forEach(([queryKey, data]) => {
            if (data && Array.isArray(data)) {
              const updatedData = data.map((task: Task) =>
                task.id === taskId ? optimisticTask : task
              );
              queryClient.setQueryData(queryKey, updatedData);
            }
          });
        }

        return {
          previousTask,
          previousTasksQueries: tasksQueries,
          previousMyTasksQueries: myTasksQueries,
          previousTodayTasksQueries: todayTasksQueries,
          previousOverdueTasksQueries: overdueTasksQueries,
          previousTaskStatsQueries: taskStatsQueries,
        };
      },
      onError: (error, { taskId }, context) => {
        // Rollback on error
        if (context?.previousTask) {
          queryClient.setQueryData(
            [QUERY_KEYS.TASK, taskId],
            context.previousTask
          );
        }

        // Rollback all related queries
        if (context?.previousTasksQueries) {
          context.previousTasksQueries.forEach(([queryKey, data]) => {
            queryClient.setQueryData(queryKey, data);
          });
        }

        if (context?.previousMyTasksQueries) {
          context.previousMyTasksQueries.forEach(([queryKey, data]) => {
            queryClient.setQueryData(queryKey, data);
          });
        }

        if (context?.previousTodayTasksQueries) {
          context.previousTodayTasksQueries.forEach(([queryKey, data]) => {
            queryClient.setQueryData(queryKey, data);
          });
        }

        if (context?.previousOverdueTasksQueries) {
          context.previousOverdueTasksQueries.forEach(([queryKey, data]) => {
            queryClient.setQueryData(queryKey, data);
          });
        }

        if (context?.previousTaskStatsQueries) {
          context.previousTaskStatsQueries.forEach(([queryKey, data]) => {
            queryClient.setQueryData(queryKey, data);
          });
        }

        console.error('Complete task failed:', error);
      },
      onSuccess: (completedTask, { taskId }) => {
        // Update with real data from server
        queryClient.setQueryData([QUERY_KEYS.TASK, taskId], completedTask);
      },
      onSettled: (_, __, { taskId }) => {
        // Always refetch after mutation to ensure consistency
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.TASK, taskId] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.TASKS] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.MY_TASKS] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.TODAY_TASKS] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.OVERDUE_TASKS] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.TASK_STATS] });
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEYS.TASK_HISTORY, taskId],
        });
      },
    });
  };

  /**
   * Reassign task mutation
   */
  const useReassignTask = () => {
    return useMutation({
      mutationFn: async ({
        taskId,
        data,
      }: {
        taskId: string;
        data: ReassignTaskRequest;
      }) => {
        await tasksApi.reassignTask(taskId, data);
      },
      onSuccess: (_, { taskId }) => {
        // Invalidate task and related queries
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.TASK, taskId] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.TASKS] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.MY_TASKS] });
      },
      onError: error => {
        console.error('Reassign task failed:', error);
      },
    });
  };

  /**
   * Bulk complete tasks mutation
   */
  const useBulkCompleteTasks = () => {
    return useMutation({
      mutationFn: async (taskIds: string[]) => {
        const completedTasks = await tasksApi.bulkCompleteTasks(taskIds);
        return completedTasks;
      },
      onSuccess: completedTasks => {
        // Update tasks in cache
        completedTasks.forEach(task => {
          queryClient.setQueryData([QUERY_KEYS.TASK, task.id], task);
        });

        // Invalidate related queries
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.TASKS] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.MY_TASKS] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.TODAY_TASKS] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.OVERDUE_TASKS] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.TASK_STATS] });
      },
      onError: error => {
        console.error('Bulk complete tasks failed:', error);
      },
    });
  };

  /**
   * Bulk delete tasks mutation
   */
  const useBulkDeleteTasks = () => {
    return useMutation({
      mutationFn: async (taskIds: string[]) => {
        await tasksApi.bulkDeleteTasks(taskIds);
        return taskIds;
      },
      onSuccess: taskIds => {
        // Remove tasks from cache
        taskIds.forEach(taskId => {
          queryClient.removeQueries({ queryKey: [QUERY_KEYS.TASK, taskId] });
          queryClient.removeQueries({
            queryKey: [QUERY_KEYS.TASK_HISTORY, taskId],
          });
        });

        // Invalidate related queries
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.TASKS] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.MY_TASKS] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.TODAY_TASKS] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.OVERDUE_TASKS] });
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.TASK_STATS] });
      },
      onError: error => {
        console.error('Bulk delete tasks failed:', error);
      },
    });
  };

  return {
    // Queries
    useTasksList,
    useTask,
    useMyTasks,
    useTodayTasks,
    useOverdueTasks,
    useTaskStats,
    useTaskHistory,

    // Mutations
    useCreateTask,
    useUpdateTask,
    useDeleteTask,
    useCompleteTask,
    useReassignTask,
    useBulkCompleteTasks,
    useBulkDeleteTasks,
  };
};
