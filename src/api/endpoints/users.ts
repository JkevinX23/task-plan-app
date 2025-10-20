import { apiClient } from '@/api/client/axios';
import {
  User,
  UpdateProfileRequest,
  UpdateNotificationPreferencesRequest,
  UserSchema,
  UpdateProfileRequestSchema,
  UpdateNotificationPreferencesRequestSchema,
} from '@/models/schemas';

/**
 * Users API endpoints
 * Handles user profile and preferences management
 */
export const usersApi = {
  /**
   * Get user profile
   */
  async getProfile(): Promise<User> {
    const response = await apiClient.get<User>('/api/users/me');
    return UserSchema.parse(response);
  },

  /**
   * Update user profile
   */
  async updateProfile(data: UpdateProfileRequest): Promise<User> {
    const validatedData = UpdateProfileRequestSchema.parse(data);

    const response = await apiClient.put<User>('/api/users/me', validatedData);
    return UserSchema.parse(response);
  },

  /**
   * Upload user avatar
   */
  async uploadAvatar(file: FormData): Promise<{ avatarUrl: string }> {
    const response = await apiClient.upload<{ avatarUrl: string }>(
      '/api/users/me/avatar',
      file
    );

    return response as any;
  },

  /**
   * Delete user avatar
   */
  async deleteAvatar(): Promise<void> {
    await apiClient.delete('/api/users/me/avatar');
  },

  /**
   * Get notification preferences
   */
  async getNotificationPreferences(): Promise<{
    id: string;
    userId: string;
    emailReminders: boolean;
    pushReminders: boolean;
    weeklySummary: boolean;
    overdueAlerts: boolean;
    createdAt: string;
    updatedAt: string;
  }> {
    const response = await apiClient.get(
      '/api/users/me/notification-preferences'
    );
    return response as any;
  },

  /**
   * Update notification preferences
   */
  async updateNotificationPreferences(
    data: UpdateNotificationPreferencesRequest
  ): Promise<{
    id: string;
    userId: string;
    emailReminders: boolean;
    pushReminders: boolean;
    weeklySummary: boolean;
    overdueAlerts: boolean;
    createdAt: string;
    updatedAt: string;
  }> {
    const validatedData =
      UpdateNotificationPreferencesRequestSchema.parse(data);

    const response = await apiClient.put(
      '/api/users/me/notification-preferences',
      validatedData
    );

    return response as any;
  },

  /**
   * Get user statistics
   */
  async getUserStats(): Promise<{
    totalTasksCompleted: number;
    currentStreak: number;
    longestStreak: number;
    averageCompletionTime: number;
    tasksCompletedThisWeek: number;
    tasksCompletedThisMonth: number;
    favoriteTaskType: string;
    mostProductiveDay: string;
  }> {
    const response = await apiClient.get('/api/users/me/stats');
    return response as any;
  },

  /**
   * Get user activity log
   */
  async getUserActivity(params?: {
    page?: number;
    limit?: number;
    type?: string;
  }): Promise<{
    activities: Array<{
      id: string;
      type: string;
      description: string;
      createdAt: string;
      metadata?: Record<string, unknown>;
    }>;
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    const response = await apiClient.get('/api/users/me/activity', { params });
    return response as any;
  },

  /**
   * Update user timezone
   */
  async updateTimezone(timezone: string): Promise<User> {
    const response = await apiClient.put<User>('/api/users/me/timezone', {
      timezone,
    });

    return UserSchema.parse(response);
  },

  /**
   * Update user theme preference
   */
  async updateTheme(theme: 'LIGHT' | 'DARK'): Promise<User> {
    const response = await apiClient.put<User>('/api/users/me/theme', {
      theme,
    });

    return UserSchema.parse(response);
  },

  /**
   * Get user's task history
   */
  async getTaskHistory(params?: {
    page?: number;
    limit?: number;
    taskId?: string;
    fromDate?: string;
    toDate?: string;
  }): Promise<{
    history: Array<{
      id: string;
      taskId: string;
      taskTitle: string;
      doneAt: string;
      notes?: string;
    }>;
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    const response = await apiClient.get('/api/users/me/task-history', {
      params,
    });
    return response as any;
  },

  /**
   * Export user data
   */
  async exportUserData(): Promise<{ downloadUrl: string }> {
    const response = await apiClient.post<{ downloadUrl: string }>(
      '/api/users/me/export'
    );
    return response as any;
  },

  /**
   * Request account deletion
   */
  async requestAccountDeletion(): Promise<void> {
    await apiClient.post('/api/users/me/request-deletion');
  },

  /**
   * Cancel account deletion request
   */
  async cancelAccountDeletion(): Promise<void> {
    await apiClient.delete('/api/users/me/deletion-request');
  },
};
