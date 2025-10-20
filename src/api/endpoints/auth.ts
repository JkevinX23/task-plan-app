import { apiClient } from '@/api/client/axios';
import {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  AuthTokens,
  User,
  LoginRequestSchema,
  RegisterRequestSchema,
  AuthResponseSchema,
  AuthTokensSchema,
  UserSchema,
} from '@/models/schemas';

/**
 * Authentication API endpoints
 * Handles login, register, refresh, logout, and user profile operations
 */
export const authApi = {
  /**
   * Login with email and password
   */
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const validatedCredentials = LoginRequestSchema.parse(credentials);
    const response = await apiClient.post<AuthResponse>(
      '/api/auth/login',
      validatedCredentials
    );

    return AuthResponseSchema.parse(response);
  },

  /**
   * Register new user (create house or join existing)
   */
  async register(data: RegisterRequest): Promise<AuthResponse> {
    const validatedData = RegisterRequestSchema.parse(data);

    const response = await apiClient.post<AuthResponse>(
      '/api/auth/register',
      validatedData
    );

    return AuthResponseSchema.parse(response);
  },

  /**
   * Refresh access token using refresh token
   */
  async refresh(refreshToken: string): Promise<AuthTokens> {
    const response = await apiClient.post<AuthTokens>('/api/auth/refresh', {
      refreshToken,
    });

    return AuthTokensSchema.parse(response);
  },

  /**
   * Logout user (invalidate refresh token)
   */
  async logout(): Promise<void> {
    await apiClient.post('/api/auth/logout');
  },

  /**
   * Get current user profile
   */
  async getMe(): Promise<User> {
    const response = await apiClient.get<User>('/api/users/me');
    return UserSchema.parse(response);
  },

  /**
   * Update user profile
   */
  async updateProfile(data: Partial<User>): Promise<User> {
    const response = await apiClient.put<User>('/api/users/me/profile', data);
    return UserSchema.parse(response);
  },

  /**
   * Change user password
   */
  async changePassword(data: {
    currentPassword: string;
    newPassword: string;
  }): Promise<void> {
    await apiClient.put('/api/users/me/password', data);
  },

  /**
   * Request password reset
   */
  async requestPasswordReset(email: string): Promise<void> {
    await apiClient.post('/api/users/password-reset', { email });
  },

  /**
   * Reset password with token
   */
  async resetPassword(data: {
    token: string;
    newPassword: string;
  }): Promise<void> {
    await apiClient.post('/api/users/reset-password', data);
  },

  /**
   * Verify email with token
   */
  async verifyEmail(token: string): Promise<void> {
    await apiClient.post('/api/users/verify-email', { token });
  },

  /**
   * Resend email verification
   */
  async resendEmailVerification(): Promise<void> {
    await apiClient.post('/api/users/resend-verification');
  },

  /**
   * Delete user account
   */
  async deleteAccount(password: string): Promise<void> {
    await apiClient.delete('/api/users/me', {
      data: { password, confirmation: 'EXCLUIR' },
    } as any);
  },
};
