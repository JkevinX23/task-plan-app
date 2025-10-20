// Enums
export enum UserRole {
  OWNER = 'OWNER',
  MEMBER = 'MEMBER',
}

export enum UserTheme {
  LIGHT = 'LIGHT',
  DARK = 'DARK',
}

export enum TaskType {
  RECURRING = 'RECURRING',
  ON_DATE = 'ON_DATE',
  NO_DEADLINE = 'NO_DEADLINE',
}

export enum TaskPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

export enum HouseMemberAction {
  JOINED = 'JOINED',
  LEFT = 'LEFT',
  REMOVED = 'REMOVED',
}

// Base interfaces
export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  houseId: string;
  pictureUrl?: string;
  bio?: string;
  timezone?: string;
  theme: UserTheme;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

export interface House {
  id: string;
  name: string;
  description?: string;
  pictureUrl?: string;
  inviteCode: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
  users?: User[];
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  type: TaskType;
  priority: TaskPriority;
  recurrence?: string; // JSON string
  date?: string; // ISO string for ON_DATE tasks
  houseId: string;
  createdById: string;
  active: boolean;
  nextExecutionAt?: string; // ISO string
  createdAt: string;
  updatedAt: string;
  assignments?: TaskAssignment[];
  histories?: TaskHistory[];
  attachments?: TaskAttachment[];
  tags?: TaskTag[];
  changeLogs?: TaskChangeLog[];
}

export interface TaskAssignment {
  id: string;
  taskId: string;
  userId: string;
  order: number;
  active: boolean;
  assignedAt: string;
  user?: User;
}

export interface TaskHistory {
  id: string;
  taskId: string;
  userId: string;
  doneAt: string;
  notes?: string;
  user?: User;
}

export interface TaskAttachment {
  id: string;
  taskId: string;
  uploadedBy: string;
  filename: string;
  filepath: string;
  mimetype: string;
  size: number;
  createdAt: string;
  user?: User;
}

export interface TaskChangeLog {
  id: string;
  taskId: string;
  userId: string;
  action: string;
  changes: Record<string, unknown>;
  createdAt: string;
  user?: User;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
  houseId: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskTag {
  taskId: string;
  tagId: string;
  tag?: Tag;
}

export interface NotificationPreferences {
  id: string;
  userId: string;
  emailReminders: boolean;
  pushReminders: boolean;
  weeklySummary: boolean;
  overdueAlerts: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  resource: string;
  resourceId?: string;
  ip?: string;
  details?: Record<string, unknown>;
  createdAt: string;
  user?: User;
}

export interface HouseMemberHistory {
  id: string;
  houseId: string;
  userId: string;
  action: HouseMemberAction;
  createdAt: string;
  house?: House;
  user?: User;
}

// API Response types
export interface ApiResponse<T> {
  message?: string;
  data: T;
}

export interface ApiError {
  error: {
    message: string;
    statusCode: number;
    errors?: Record<string, string[]>;
  };
}

// Auth types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  houseName?: string;
  houseInviteCode?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: User;
  tokens: AuthTokens;
}

// Task creation/update types
export interface CreateTaskRequest {
  title: string;
  description?: string;
  type: TaskType;
  priority?: TaskPriority;
  recurrence?: RecurrenceConfig;
  date?: string; // ISO string for ON_DATE tasks
  userIds: string[];
  tagIds?: string[];
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  priority?: TaskPriority;
  active?: boolean;
  userIds?: string[];
  tagIds?: string[];
}

export interface RecurrenceConfig {
  freq: 'daily' | 'weekly' | 'monthly';
  interval: number;
  byWeekDay?: number[]; // 0=Sunday, 1=Monday, etc.
}

export interface CompleteTaskRequest {
  notes?: string;
}

export interface ReassignTaskRequest {
  userIdsOrder: string[];
}

// House types
export interface UpdateHouseRequest {
  name?: string;
  description?: string;
  pictureUrl?: string;
}

export interface RemoveUserRequest {
  userId: string;
}

// User types
export interface UpdateProfileRequest {
  name?: string;
  bio?: string;
  timezone?: string;
  theme?: UserTheme;
}

export interface UpdateNotificationPreferencesRequest {
  emailReminders?: boolean;
  pushReminders?: boolean;
  weeklySummary?: boolean;
  overdueAlerts?: boolean;
}

// Query params
export interface TaskFilters {
  active?: boolean;
  type?: TaskType;
  priority?: TaskPriority;
  assignedTo?: string;
  houseId?: string;
  search?: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}
