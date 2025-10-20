/**
 * API Endpoints
 * Centralized exports for all API endpoints
 */

export { authApi } from './auth';
export { housesApi } from './houses';
export { tasksApi } from './tasks';
export { tagsApi } from './tags';
export { usersApi } from './users';
export { attachmentsApi } from './attachments';

// Re-export types for convenience
export type {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  AuthTokens,
  User,
  House,
  Task,
  CreateTaskRequest,
  UpdateTaskRequest,
  CompleteTaskRequest,
  ReassignTaskRequest,
  TaskFilters,
  PaginationParams,
  Tag,
  UpdateProfileRequest,
  UpdateNotificationPreferencesRequest,
  TaskAttachment,
} from '@/models/schemas';
