import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authApi } from '@/api/endpoints';
import { QUERY_KEYS } from '@/constants';
import { useAuthStore } from '@/store/authStore';
import type { LoginRequest, RegisterRequest, User } from '@/models/schemas';

/**
 * Authentication React Query hooks
 * Handles login, register, logout, and user profile operations
 */
export const useAuth = () => {
  const queryClient = useQueryClient();
  const { setUser, setTokensObject, clearAuth } = useAuthStore();

  /**
   * Get current user profile
   */
  const useUser = () => {
    return useQuery({
      queryKey: QUERY_KEYS.USER,
      queryFn: authApi.getMe,
      enabled: useAuthStore.getState().isAuthenticated,
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  };

  /**
   * Login mutation
   */
  const useLogin = () => {
    return useMutation({
      mutationFn: async (credentials: LoginRequest) => {
        const response = await authApi.login(credentials);
        return response;
      },
      onSuccess: data => {
        // Update auth store
        setUser(data.user);
        setTokensObject(data.tokens);

        // Invalidate and refetch user data
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.USER });
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.HOUSE });
      },
      onError: error => {
        console.error('Login failed:', error);
        // Clear auth state on error
        clearAuth();
      },
      retry: false, // Prevent automatic retries on login failures
    });
  };

  /**
   * Register mutation
   */
  const useRegister = () => {
    return useMutation({
      mutationFn: async (data: RegisterRequest) => {
        const response = await authApi.register(data);
        return response;
      },
      onSuccess: data => {
        // Update auth store
        setUser(data.user);
        setTokensObject(data.tokens);

        // Invalidate and refetch user data
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.USER });
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.HOUSE });
      },
      onError: error => {
        console.error('Registration failed:', error);
        // Clear auth state on error
        clearAuth();
      },
      retry: false, // Prevent automatic retries on registration failures
    });
  };

  /**
   * Logout mutation
   */
  const useLogout = () => {
    return useMutation({
      mutationFn: async () => {
        try {
          await authApi.logout();
        } catch (error) {
          console.error('Logout API call failed:', error);
          // Continue with logout even if API call fails
        }
      },
      onSuccess: () => {
        // Clear auth store
        clearAuth();

        // Clear all cached data
        queryClient.clear();
      },
      onError: error => {
        console.error('Logout failed:', error);
        // Still clear auth state on error
        clearAuth();
        queryClient.clear();
      },
    });
  };

  /**
   * Update profile mutation
   */
  const useUpdateProfile = () => {
    return useMutation({
      mutationFn: async (data: Partial<User>) => {
        const updatedUser = await authApi.updateProfile(data);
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
   * Change password mutation
   */
  const useChangePassword = () => {
    return useMutation({
      mutationFn: async (data: {
        currentPassword: string;
        newPassword: string;
      }) => {
        await authApi.changePassword(data);
      },
      onError: error => {
        console.error('Password change failed:', error);
      },
    });
  };

  /**
   * Request password reset mutation
   */
  const useRequestPasswordReset = () => {
    return useMutation({
      mutationFn: async (email: string) => {
        await authApi.requestPasswordReset(email);
      },
      onError: error => {
        console.error('Password reset request failed:', error);
      },
    });
  };

  /**
   * Reset password mutation
   */
  const useResetPassword = () => {
    return useMutation({
      mutationFn: async (data: { token: string; newPassword: string }) => {
        await authApi.resetPassword(data);
      },
      onError: error => {
        console.error('Password reset failed:', error);
      },
    });
  };

  /**
   * Verify email mutation
   */
  const useVerifyEmail = () => {
    return useMutation({
      mutationFn: async (token: string) => {
        await authApi.verifyEmail(token);
      },
      onSuccess: () => {
        // Invalidate user data to refetch updated status
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.USER });
      },
      onError: error => {
        console.error('Email verification failed:', error);
      },
    });
  };

  /**
   * Resend email verification mutation
   */
  const useResendEmailVerification = () => {
    return useMutation({
      mutationFn: async () => {
        await authApi.resendEmailVerification();
      },
      onError: error => {
        console.error('Resend email verification failed:', error);
      },
    });
  };

  /**
   * Delete account mutation
   */
  const useDeleteAccount = () => {
    return useMutation({
      mutationFn: async (password: string) => {
        await authApi.deleteAccount(password);
      },
      onSuccess: () => {
        // Clear auth state and all cached data
        clearAuth();
        queryClient.clear();
      },
      onError: error => {
        console.error('Account deletion failed:', error);
      },
    });
  };

  return {
    // Queries
    useUser,

    // Mutations
    useLogin,
    useRegister,
    useLogout,
    useUpdateProfile,
    useChangePassword,
    useRequestPasswordReset,
    useResetPassword,
    useVerifyEmail,
    useResendEmailVerification,
    useDeleteAccount,
  };
};
