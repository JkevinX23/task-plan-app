// API Configuration
export const API_CONFIG = {
  BASE_URL: process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api',
  TIMEOUT: parseInt(process.env.EXPO_PUBLIC_API_TIMEOUT || '30000'),
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000,
} as const;

// App Configuration
export const APP_CONFIG = {
  NAME: process.env.EXPO_PUBLIC_APP_NAME || 'TaskPlan',
  VERSION: process.env.EXPO_PUBLIC_APP_VERSION || '1.0.0',
  ENV: process.env.EXPO_PUBLIC_ENV || 'development',
} as const;

// Storage Keys
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  USER_DATA: 'user_data',
  HOUSE_DATA: 'house_data',
  NOTIFICATION_TOKEN: 'notification_token',
  ONBOARDING_COMPLETED: 'onboarding_completed',
  THEME_PREFERENCE: 'theme_preference',
} as const;

// React Query Keys
export const QUERY_KEYS = {
  // Auth
  AUTH: ['auth'] as const,
  USER: ['user'] as const,

  // Houses
  HOUSE: ['house'] as const,
  HOUSE_MEMBERS: ['house', 'members'] as const,
  HOUSE_STATS: ['house', 'stats'] as const,
  HOUSE_ACTIVITY: ['house', 'activity'] as const,

  // Tasks
  TASKS: ['tasks'] as const,
  TASK: (id: string) => ['task', id] as const,
  TASK_HISTORY: (id: string) => ['task', id, 'history'] as const,
  MY_TASKS: ['my-tasks'] as const,
  TODAY_TASKS: ['today-tasks'] as const,
  OVERDUE_TASKS: ['overdue-tasks'] as const,
  TASK_STATS: ['task-stats'] as const,

  // Tags
  TAGS: ['tags'] as const,
  TAG: (id: string) => ['tag', id] as const,
  POPULAR_TAGS: ['popular-tags'] as const,
  SEARCH_TAGS: ['search-tags'] as const,

  // Attachments
  TASK_ATTACHMENTS: (taskId: string) =>
    ['task', taskId, 'attachments'] as const,
  ATTACHMENT: (id: string) => ['attachment', id] as const,
  USER_ATTACHMENTS: ['user-attachments'] as const,
  ATTACHMENT_STATS: ['attachment-stats'] as const,
  ATTACHMENT_URL: (id: string) => ['attachment', id, 'url'] as const,

  // User
  USER_STATS: ['user-stats'] as const,
  USER_ACTIVITY: ['user-activity'] as const,

  // Notifications
  NOTIFICATION_PREFERENCES: ['notification-preferences'] as const,
} as const;

// Task Types
export const TASK_TYPES = {
  RECURRING: 'RECURRING',
  ON_DATE: 'ON_DATE',
  NO_DEADLINE: 'NO_DEADLINE',
} as const;

export const TASK_PRIORITIES = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  URGENT: 'URGENT',
} as const;

// User Roles
export const USER_ROLES = {
  OWNER: 'OWNER',
  MEMBER: 'MEMBER',
} as const;

// Themes
export const THEMES = {
  LIGHT: 'LIGHT',
  DARK: 'DARK',
} as const;

// Recurrence Options
export const RECURRENCE_OPTIONS = {
  FREQUENCIES: [
    { value: 'daily', label: 'Diário' },
    { value: 'weekly', label: 'Semanal' },
    { value: 'monthly', label: 'Mensal' },
  ],
  WEEK_DAYS: [
    { value: 0, label: 'Domingo' },
    { value: 1, label: 'Segunda' },
    { value: 2, label: 'Terça' },
    { value: 3, label: 'Quarta' },
    { value: 4, label: 'Quinta' },
    { value: 5, label: 'Sexta' },
    { value: 6, label: 'Sábado' },
  ],
} as const;

// Priority Colors
export const PRIORITY_COLORS = {
  LOW: '#22c55e', // green-500
  MEDIUM: '#3b82f6', // blue-500
  HIGH: '#f59e0b', // amber-500
  URGENT: '#ef4444', // red-500
} as const;

// Task Type Icons
export const TASK_TYPE_ICONS = {
  RECURRING: 'repeat',
  ON_DATE: 'calendar',
  NO_DEADLINE: 'clock',
} as const;

// Priority Icons
export const PRIORITY_ICONS = {
  LOW: 'chevron-down',
  MEDIUM: 'minus',
  HIGH: 'chevron-up',
  URGENT: 'alert-triangle',
} as const;

// Navigation
export const NAVIGATION = {
  AUTH: {
    LOGIN: '/login',
    REGISTER: '/register',
  },
  TABS: {
    HOME: '/',
    TASKS: '/tasks',
    HOUSE: '/house',
    PROFILE: '/profile',
  },
  TASKS: {
    CREATE: '/tasks/create',
    EDIT: (id: string) => `/tasks/${id}/edit`,
    DETAIL: (id: string) => `/tasks/${id}`,
  },
} as const;

// Animation Durations
export const ANIMATION_DURATION = {
  FAST: 200,
  NORMAL: 300,
  SLOW: 500,
} as const;

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
} as const;

// Validation
export const VALIDATION = {
  PASSWORD_MIN_LENGTH: 6,
  NAME_MIN_LENGTH: 2,
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  INVITE_CODE_LENGTH: 8,
} as const;

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Erro de conexão. Verifique sua internet.',
  UNAUTHORIZED: 'Sessão expirada. Faça login novamente.',
  FORBIDDEN: 'Você não tem permissão para esta ação.',
  NOT_FOUND: 'Recurso não encontrado.',
  VALIDATION_ERROR: 'Dados inválidos. Verifique os campos.',
  SERVER_ERROR: 'Erro interno do servidor. Tente novamente.',
  UNKNOWN_ERROR: 'Erro desconhecido. Tente novamente.',
} as const;

// Success Messages
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Login realizado com sucesso!',
  REGISTER_SUCCESS: 'Conta criada com sucesso!',
  LOGOUT_SUCCESS: 'Logout realizado com sucesso!',
  TASK_CREATED: 'Tarefa criada com sucesso!',
  TASK_UPDATED: 'Tarefa atualizada com sucesso!',
  TASK_COMPLETED: 'Tarefa marcada como concluída!',
  TASK_DELETED: 'Tarefa excluída com sucesso!',
  PROFILE_UPDATED: 'Perfil atualizado com sucesso!',
  HOUSE_UPDATED: 'Casa atualizada com sucesso!',
  MEMBER_REMOVED: 'Membro removido com sucesso!',
} as const;

// Deep Links
export const DEEP_LINKS = {
  SCHEME: 'taskplan',
  PREFIXES: ['taskplan://'],
  TASK_DETAIL: (id: string) => `taskplan://tasks/${id}`,
} as const;

// Notification Types
export const NOTIFICATION_TYPES = {
  TASK_REMINDER: 'task_reminder',
  TASK_ASSIGNED: 'task_assigned',
  TASK_COMPLETED: 'task_completed',
  WEEKLY_SUMMARY: 'weekly_summary',
  OVERDUE_ALERT: 'overdue_alert',
} as const;

// Cache Configuration
export const CACHE_CONFIG = {
  STALE_TIME: 5 * 60 * 1000, // 5 minutes
  CACHE_TIME: 10 * 60 * 1000, // 10 minutes
  REFETCH_ON_WINDOW_FOCUS: true,
  REFETCH_ON_RECONNECT: true,
} as const;

// File Upload
export const FILE_UPLOAD = {
  MAX_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
  COMPRESSION_QUALITY: 0.8,
} as const;

// Timezone
export const TIMEZONE = {
  DEFAULT: 'America/Sao_Paulo',
  UTC: 'UTC',
} as const;
