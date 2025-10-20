import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usersApi } from '@/api/endpoints';
import { QUERY_KEYS } from '@/constants';
import { useAuthStore } from '@/store/authStore';
import type {
  UpdateProfileRequest,
  UpdateNotificationPreferencesRequest,
} from '@/models/schemas';

/**
 * Profile React Query hooks
 * Handles user profile and preferences management
 */
export const useProfile = () => {
  const queryClient = useQueryClient();
  const { setUser } = useAuthStore();

  /**
   * Get user profile
   */
  const useUserProfile = () => {
    return useQuery({
      queryKey: QUERY_KEYS.USER,
      queryFn: usersApi.getProfile,
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  };

  /**
   * Get notification preferences
   */
  const useNotificationPreferences = () => {
    return useQuery({
      queryKey: [QUERY_KEYS.NOTIFICATION_PREFERENCES],
      queryFn: usersApi.getNotificationPreferences,
      staleTime: 10 * 60 * 1000, // 10 minutes
    });
  };

  /**
   * Get user statistics
   */
  const useUserStats = () => {
    return useQuery({
      queryKey: [QUERY_KEYS.USER_STATS],
      queryFn: usersApi.getUserStats,
      staleTime: 15 * 60 * 1000, // 15 minutes
    });
  };

  /**
   * Get user activity log
   */
  const useUserActivity = (params?: {
    page?: number;
    limit?: number;
    type?: string;
  }) => {
    return useQuery({
      queryKey: [QUERY_KEYS.USER_ACTIVITY, params],
      queryFn: () => usersApi.getUserActivity(params),
      staleTime: 2 * 60 * 1000, // 2 minutes
    });
  };

  /**
   * Get user's task history
   */
  const useTaskHistory = (params?: {
    page?: number;
    limit?: number;
    taskId?: string;
    fromDate?: string;
    toDate?: string;
  }) => {
    return useQuery({
      queryKey: [QUERY_KEYS.TASK_HISTORY, params],
      queryFn: () => usersApi.getTaskHistory(params),
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  };

  /**
   * Update profile mutation
   */
  const useUpdateProfile = () => {
    return useMutation({
      mutationFn: async (data: UpdateProfileRequest) => {
        const updatedUser = await usersApi.updateProfile(data);
        return updatedUser;
      },
      onSuccess: updatedUser => {
        // Update auth store
        setUser(updatedUser);

        // Update cached user data
        queryClient.setQueryData(QUERY_KEYS.USER, updatedUser);
      },
      onError: error => {
        console.error('Profile update failed:', error);
      },
    });
  };

  /**
   * Upload avatar mutation
   */
  const useUploadAvatar = () => {
    return useMutation({
      mutationFn: async (file: FormData) => {
        const response = await usersApi.uploadAvatar(file);
        return response;
      },
      onSuccess: () => {
        // Invalidate user profile to get updated avatar
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.USER });
      },
      onError: error => {
        console.error('Avatar upload failed:', error);
      },
    });
  };

  /**
   * Delete avatar mutation
   */
  const useDeleteAvatar = () => {
    return useMutation({
      mutationFn: async () => {
        await usersApi.deleteAvatar();
      },
      onSuccess: () => {
        // Invalidate user profile to get updated avatar
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.USER });
      },
      onError: error => {
        console.error('Avatar deletion failed:', error);
      },
    });
  };

  /**
   * Update notification preferences mutation
   */
  const useUpdateNotificationPreferences = () => {
    return useMutation({
      mutationFn: async (data: UpdateNotificationPreferencesRequest) => {
        const updatedPreferences =
          await usersApi.updateNotificationPreferences(data);
        return updatedPreferences;
      },
      onSuccess: updatedPreferences => {
        // Update cached preferences
        queryClient.setQueryData(
          [QUERY_KEYS.NOTIFICATION_PREFERENCES],
          updatedPreferences
        );
      },
      onError: error => {
        console.error('Notification preferences update failed:', error);
      },
    });
  };

  /**
   * Update timezone mutation
   */
  const useUpdateTimezone = () => {
    return useMutation({
      mutationFn: async (timezone: string) => {
        const updatedUser = await usersApi.updateTimezone(timezone);
        return updatedUser;
      },
      onSuccess: updatedUser => {
        // Update auth store
        setUser(updatedUser);

        // Update cached user data
        queryClient.setQueryData(QUERY_KEYS.USER, updatedUser);
      },
      onError: error => {
        console.error('Timezone update failed:', error);
      },
    });
  };

  /**
   * Update theme mutation
   */
  const useUpdateTheme = () => {
    return useMutation({
      mutationFn: async (theme: 'LIGHT' | 'DARK') => {
        const updatedUser = await usersApi.updateTheme(theme);
        return updatedUser;
      },
      onSuccess: updatedUser => {
        // Update auth store
        setUser(updatedUser);

        // Update cached user data
        queryClient.setQueryData(QUERY_KEYS.USER, updatedUser);
      },
      onError: error => {
        console.error('Theme update failed:', error);
      },
    });
  };

  /**
   * Export user data mutation
   */
  const useExportUserData = () => {
    return useMutation({
      mutationFn: async () => {
        const response = await usersApi.exportUserData();
        return response;
      },
      onError: error => {
        console.error('Export user data failed:', error);
      },
    });
  };

  /**
   * Request account deletion mutation
   */
  const useRequestAccountDeletion = () => {
    return useMutation({
      mutationFn: async () => {
        await usersApi.requestAccountDeletion();
      },
      onError: error => {
        console.error('Request account deletion failed:', error);
      },
    });
  };

  /**
   * Cancel account deletion request mutation
   */
  const useCancelAccountDeletion = () => {
    return useMutation({
      mutationFn: async () => {
        await usersApi.cancelAccountDeletion();
      },
      onError: error => {
        console.error('Cancel account deletion failed:', error);
      },
    });
  };

  return {
    // Queries
    useUserProfile,
    useNotificationPreferences,
    useUserStats,
    useUserActivity,
    useTaskHistory,

    // Mutations
    useUpdateProfile,
    useUploadAvatar,
    useDeleteAvatar,
    useUpdateNotificationPreferences,
    useUpdateTimezone,
    useUpdateTheme,
    useExportUserData,
    useRequestAccountDeletion,
    useCancelAccountDeletion,
  };
};
