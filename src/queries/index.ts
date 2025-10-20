/**
 * React Query Hooks
 * Centralized exports for all custom React Query hooks
 */

export { useAuth } from './useAuth';
export { useTasks } from './useTasks';
export { useHouse } from './useHouse';
export { useTags } from './useTags';
export { useProfile } from './useProfile';
export { useAttachments } from './useAttachments';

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
