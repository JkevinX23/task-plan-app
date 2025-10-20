import { apiClient } from '@/api/client/axios';
import {
  Task,
  CreateTaskRequest,
  UpdateTaskRequest,
  CompleteTaskRequest,
  ReassignTaskRequest,
  TaskFilters,
  PaginationParams,
  TaskSchema,
  CreateTaskRequestSchema,
  UpdateTaskRequestSchema,
  CompleteTaskRequestSchema,
  ReassignTaskRequestSchema,
  TaskFiltersSchema,
  PaginationParamsSchema,
} from '@/models/schemas';

/**
 * Tasks API endpoints
 * Handles task CRUD operations, completion, and management
 */
export const tasksApi = {
  /**
   * Get tasks with filters and pagination
   */
  async getTasks(
    houseId: string,
    filters?: TaskFilters,
    pagination?: PaginationParams
  ): Promise<{
    tasks: Task[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    const params: Record<string, unknown> = { houseId };

    if (filters) {
      const validatedFilters = TaskFiltersSchema.parse(filters);
      Object.assign(params, validatedFilters);
    }

    if (pagination) {
      const validatedPagination = PaginationParamsSchema.parse(pagination);
      Object.assign(params, validatedPagination);
    }

    const response = await apiClient.get<Task[]>(
      `/api/houses/${houseId}/tasks`,
      { params }
    );

    return {
      tasks: response.map(task => TaskSchema.parse(task)),
      pagination: {
        page: 1,
        limit: response.length,
        total: response.length,
        totalPages: 1,
      },
    };
  },

  /**
   * Get single task by ID
   */
  async getTask(taskId: string): Promise<Task> {
    const response = await apiClient.get<Task>(`/api/tasks/${taskId}`);
    return TaskSchema.parse(response);
  },

  /**
   * Create new task
   */
  async createTask(houseId: string, data: CreateTaskRequest): Promise<Task> {
    const validatedData = CreateTaskRequestSchema.parse(data);

    const response = await apiClient.post<Task>(
      `/api/houses/${houseId}/tasks`,
      validatedData
    );

    return TaskSchema.parse(response);
  },

  /**
   * Update existing task
   */
  async updateTask(taskId: string, data: UpdateTaskRequest): Promise<Task> {
    const validatedData = UpdateTaskRequestSchema.parse(data);

    const response = await apiClient.put<Task>(
      `/api/tasks/${taskId}`,
      validatedData
    );

    return TaskSchema.parse(response);
  },

  /**
   * Delete task
   */
  async deleteTask(taskId: string): Promise<void> {
    await apiClient.delete(`/api/tasks/${taskId}`);
  },

  /**
   * Complete task
   */
  async completeTask(
    taskId: string,
    data?: CompleteTaskRequest
  ): Promise<Task> {
    const validatedData = data ? CompleteTaskRequestSchema.parse(data) : {};

    const response = await apiClient.post<Task>(
      `/api/tasks/${taskId}/complete`,
      validatedData
    );

    return TaskSchema.parse(response);
  },

  /**
   * Reassign task (reorder user assignments)
   */
  async reassignTask(taskId: string, data: ReassignTaskRequest): Promise<void> {
    const validatedData = ReassignTaskRequestSchema.parse(data);

    await apiClient.post(`/api/tasks/${taskId}/assign`, validatedData);
  },

  /**
   * Get task history
   */
  async getTaskHistory(taskId: string): Promise<
    Array<{
      id: string;
      userId: string;
      userName: string;
      doneAt: string;
      notes?: string;
    }>
  > {
    const response = await apiClient.get(`/api/tasks/${taskId}/history`);
    return response as any;
  },

  /**
   * Get user's tasks (assigned to current user)
   */
  async getMyTasks(
    filters?: Omit<TaskFilters, 'assignedTo'>,
    pagination?: PaginationParams
  ): Promise<{
    tasks: Task[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    const params: Record<string, unknown> = { assignedTo: 'me' };

    if (filters) {
      const validatedFilters = TaskFiltersSchema.parse(filters);
      Object.assign(params, validatedFilters);
    }

    if (pagination) {
      const validatedPagination = PaginationParamsSchema.parse(pagination);
      Object.assign(params, validatedPagination);
    }

    const response = await apiClient.get<{
      tasks: Task[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
      };
    }>('/api/tasks/my', { params });

    return {
      ...response,
      tasks: response.tasks.map(task => TaskSchema.parse(task)),
    };
  },

  /**
   * Get tasks for today
   */
  async getTodayTasks(houseId: string): Promise<Task[]> {
    const response = await apiClient.get<Task[]>(
      `/api/houses/${houseId}/tasks/today`
    );
    return response.map(task => TaskSchema.parse(task));
  },

  /**
   * Get overdue tasks
   */
  async getOverdueTasks(houseId: string): Promise<Task[]> {
    const response = await apiClient.get<Task[]>(
      `/api/houses/${houseId}/tasks/overdue`
    );
    return response.map(task => TaskSchema.parse(task));
  },

  /**
   * Get task statistics
   */
  async getTaskStats(houseId: string): Promise<{
    total: number;
    completed: number;
    pending: number;
    overdue: number;
    byPriority: Record<string, number>;
    byType: Record<string, number>;
  }> {
    const response = await apiClient.get(`/api/houses/${houseId}/tasks/stats`);
    return response as any;
  },

  /**
   * Bulk complete tasks
   */
  async bulkCompleteTasks(taskIds: string[]): Promise<Task[]> {
    const response = await apiClient.post<Task[]>('/api/tasks/bulk-complete', {
      taskIds,
    });

    return response.map(task => TaskSchema.parse(task));
  },

  /**
   * Bulk delete tasks
   */
  async bulkDeleteTasks(taskIds: string[]): Promise<void> {
    await apiClient.post('/api/tasks/bulk-delete', {
      taskIds,
    });
  },
};
