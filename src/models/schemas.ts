import { z } from 'zod';
import { strongPasswordSchema, emailSchema } from '@/utils/validation';
import {
  NAME_MIN_LENGTH,
  NAME_MAX_LENGTH,
  HOUSE_NAME_MIN_LENGTH,
  HOUSE_NAME_MAX_LENGTH,
  HOUSE_DESCRIPTION_MAX_LENGTH,
  TASK_TITLE_MIN_LENGTH,
  TASK_TITLE_MAX_LENGTH,
  TASK_DESCRIPTION_MAX_LENGTH,
  INVITE_CODE_MIN_LENGTH,
  BIO_MAX_LENGTH,
} from '@/constants/validation';

// Base schemas
export const UserRoleSchema = z.nativeEnum({
  OWNER: 'OWNER',
  MEMBER: 'MEMBER',
});

export const UserThemeSchema = z.nativeEnum({
  LIGHT: 'LIGHT',
  DARK: 'DARK',
});

export const TaskTypeSchema = z.nativeEnum({
  RECURRING: 'RECURRING',
  ON_DATE: 'ON_DATE',
  NO_DEADLINE: 'NO_DEADLINE',
});

export const TaskPrioritySchema = z.nativeEnum({
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  URGENT: 'URGENT',
});

export const HouseMemberActionSchema = z.nativeEnum({
  JOINED: 'JOINED',
  LEFT: 'LEFT',
  REMOVED: 'REMOVED',
});

// Entity schemas
export const UserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  role: UserRoleSchema,
  houseId: z.string(),
  pictureUrl: z.string().optional(),
  bio: z.string().optional(),
  timezone: z.string().optional(),
  theme: UserThemeSchema,
  createdAt: z.string(),
  updatedAt: z.string(),
  deletedAt: z.string().optional(),
});

export const HouseSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  pictureUrl: z.string().optional(),
  inviteCode: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  deletedAt: z.string().optional(),
  users: z.array(UserSchema).optional(),
});

export const TaskAssignmentSchema = z.object({
  id: z.string(),
  taskId: z.string(),
  userId: z.string(),
  order: z.number(),
  active: z.boolean(),
  assignedAt: z.string(),
  user: UserSchema.optional(),
});

export const TaskHistorySchema = z.object({
  id: z.string(),
  taskId: z.string(),
  userId: z.string(),
  doneAt: z.string(),
  notes: z.string().optional(),
  user: UserSchema.optional(),
});

export const TaskAttachmentSchema = z.object({
  id: z.string(),
  taskId: z.string(),
  uploadedBy: z.string(),
  filename: z.string(),
  filepath: z.string(),
  mimetype: z.string(),
  size: z.number(),
  createdAt: z.string(),
  user: UserSchema.optional(),
});

export const TaskChangeLogSchema = z.object({
  id: z.string(),
  taskId: z.string(),
  userId: z.string(),
  action: z.string(),
  changes: z.record(z.string(), z.unknown()),
  createdAt: z.string(),
  user: UserSchema.optional(),
});

export const TagSchema = z.object({
  id: z.string(),
  name: z.string(),
  color: z.string(),
  houseId: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const TaskTagSchema = z.object({
  taskId: z.string(),
  tagId: z.string(),
  tag: TagSchema.optional(),
});

export const TaskSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().optional(),
  type: TaskTypeSchema,
  priority: TaskPrioritySchema,
  recurrence: z.string().optional(),
  date: z.string().optional(),
  houseId: z.string(),
  createdById: z.string(),
  active: z.boolean(),
  nextExecutionAt: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
  assignments: z.array(TaskAssignmentSchema).optional(),
  histories: z.array(TaskHistorySchema).optional(),
  attachments: z.array(TaskAttachmentSchema).optional(),
  tags: z.array(TaskTagSchema).optional(),
  changeLogs: z.array(TaskChangeLogSchema).optional(),
});

export const NotificationPreferencesSchema = z.object({
  id: z.string(),
  userId: z.string(),
  emailReminders: z.boolean(),
  pushReminders: z.boolean(),
  weeklySummary: z.boolean(),
  overdueAlerts: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const AuditLogSchema = z.object({
  id: z.string(),
  userId: z.string(),
  action: z.string(),
  resource: z.string(),
  resourceId: z.string().optional(),
  ip: z.string().optional(),
  details: z.record(z.string(), z.unknown()).optional(),
  createdAt: z.string(),
  user: UserSchema.optional(),
});

export const HouseMemberHistorySchema = z.object({
  id: z.string(),
  houseId: z.string(),
  userId: z.string(),
  action: HouseMemberActionSchema,
  createdAt: z.string(),
  house: HouseSchema.optional(),
  user: UserSchema.optional(),
});

// API Response schemas
export const ApiResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    message: z.string().optional(),
    data: dataSchema,
  });

export const ApiErrorSchema = z.object({
  error: z.object({
    message: z.string(),
    statusCode: z.number(),
    errors: z.record(z.string(), z.array(z.string())).optional(),
  }),
});

// Auth schemas
export const LoginRequestSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'Senha é obrigatória'),
});

export const RegisterRequestSchema = z
  .object({
    name: z
      .string()
      .min(
        NAME_MIN_LENGTH,
        `Nome deve ter pelo menos ${NAME_MIN_LENGTH} caracteres`
      )
      .max(
        NAME_MAX_LENGTH,
        `Nome deve ter no máximo ${NAME_MAX_LENGTH} caracteres`
      ),
    email: emailSchema,
    password: strongPasswordSchema,
    houseName: z
      .string()
      .min(
        HOUSE_NAME_MIN_LENGTH,
        `Nome da casa deve ter pelo menos ${HOUSE_NAME_MIN_LENGTH} caracteres`
      )
      .max(
        HOUSE_NAME_MAX_LENGTH,
        `Nome da casa deve ter no máximo ${HOUSE_NAME_MAX_LENGTH} caracteres`
      )
      .optional(),
    houseInviteCode: z
      .string()
      .min(
        INVITE_CODE_MIN_LENGTH,
        `Código de convite deve ter pelo menos ${INVITE_CODE_MIN_LENGTH} caracteres`
      )
      .optional(),
  })
  .refine(data => data.houseName || data.houseInviteCode, {
    message: 'Deve fornecer nome da casa ou código de convite',
    path: ['houseName'],
  });

export const AuthTokensSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
});

export const AuthResponseSchema = z.object({
  user: UserSchema,
  tokens: AuthTokensSchema,
});

// Task schemas
export const RecurrenceConfigSchema = z.object({
  freq: z.enum(['daily', 'weekly', 'monthly']),
  interval: z.number().min(1),
  byWeekDay: z.array(z.number().min(0).max(6)).optional(),
});

export const CreateTaskRequestSchema = z
  .object({
    title: z
      .string()
      .min(
        TASK_TITLE_MIN_LENGTH,
        `Título deve ter pelo menos ${TASK_TITLE_MIN_LENGTH} caracteres`
      )
      .max(
        TASK_TITLE_MAX_LENGTH,
        `Título deve ter no máximo ${TASK_TITLE_MAX_LENGTH} caracteres`
      ),
    description: z
      .string()
      .max(
        TASK_DESCRIPTION_MAX_LENGTH,
        `Descrição deve ter no máximo ${TASK_DESCRIPTION_MAX_LENGTH} caracteres`
      )
      .optional(),
    type: TaskTypeSchema,
    priority: TaskPrioritySchema.optional(),
    recurrence: RecurrenceConfigSchema.optional(),
    date: z.string().optional(),
    userIds: z.array(z.string()).min(1, 'Deve ter pelo menos um responsável'),
    tagIds: z.array(z.string()).optional(),
  })
  .refine(
    data => {
      if (data.type === 'RECURRING' && !data.recurrence) {
        return false;
      }
      if (data.type === 'ON_DATE' && !data.date) {
        return false;
      }
      return true;
    },
    {
      message: 'Tipo de tarefa requer configuração específica',
      path: ['type'],
    }
  );

export const UpdateTaskRequestSchema = z.object({
  title: z
    .string()
    .min(
      TASK_TITLE_MIN_LENGTH,
      `Título deve ter pelo menos ${TASK_TITLE_MIN_LENGTH} caracteres`
    )
    .max(
      TASK_TITLE_MAX_LENGTH,
      `Título deve ter no máximo ${TASK_TITLE_MAX_LENGTH} caracteres`
    )
    .optional(),
  description: z
    .string()
    .max(
      TASK_DESCRIPTION_MAX_LENGTH,
      `Descrição deve ter no máximo ${TASK_DESCRIPTION_MAX_LENGTH} caracteres`
    )
    .optional(),
  priority: TaskPrioritySchema.optional(),
  active: z.boolean().optional(),
  userIds: z.array(z.string()).optional(),
  tagIds: z.array(z.string()).optional(),
});

export const CompleteTaskRequestSchema = z.object({
  notes: z.string().optional(),
});

export const ReassignTaskRequestSchema = z.object({
  userIdsOrder: z
    .array(z.string())
    .min(1, 'Deve ter pelo menos um responsável'),
});

// House schemas
export const UpdateHouseRequestSchema = z.object({
  name: z
    .string()
    .min(
      HOUSE_NAME_MIN_LENGTH,
      `Nome deve ter pelo menos ${HOUSE_NAME_MIN_LENGTH} caracteres`
    )
    .max(
      HOUSE_NAME_MAX_LENGTH,
      `Nome deve ter no máximo ${HOUSE_NAME_MAX_LENGTH} caracteres`
    )
    .optional(),
  description: z
    .string()
    .max(
      HOUSE_DESCRIPTION_MAX_LENGTH,
      `Descrição deve ter no máximo ${HOUSE_DESCRIPTION_MAX_LENGTH} caracteres`
    )
    .optional(),
  pictureUrl: z.string().url('URL inválida').optional(),
});

export const RemoveUserRequestSchema = z.object({
  userId: z.string().min(1, 'ID do usuário é obrigatório'),
});

// User schemas
export const UpdateProfileRequestSchema = z.object({
  name: z
    .string()
    .min(
      NAME_MIN_LENGTH,
      `Nome deve ter pelo menos ${NAME_MIN_LENGTH} caracteres`
    )
    .max(
      NAME_MAX_LENGTH,
      `Nome deve ter no máximo ${NAME_MAX_LENGTH} caracteres`
    )
    .optional(),
  bio: z
    .string()
    .max(BIO_MAX_LENGTH, `Bio deve ter no máximo ${BIO_MAX_LENGTH} caracteres`)
    .optional(),
  timezone: z.string().optional(),
  theme: UserThemeSchema.optional(),
});

export const UpdateNotificationPreferencesRequestSchema = z.object({
  emailReminders: z.boolean().optional(),
  pushReminders: z.boolean().optional(),
  weeklySummary: z.boolean().optional(),
  overdueAlerts: z.boolean().optional(),
});

// Query schemas
export const TaskFiltersSchema = z.object({
  active: z.boolean().optional(),
  type: TaskTypeSchema.optional(),
  priority: TaskPrioritySchema.optional(),
  assignedTo: z.string().optional(),
  houseId: z.string().optional(),
  search: z.string().optional(),
});

export const PaginationParamsSchema = z.object({
  page: z.number().min(1).optional(),
  limit: z.number().min(1).max(100).optional(),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});

// Export types
export type User = z.infer<typeof UserSchema>;
export type House = z.infer<typeof HouseSchema>;
export type Task = z.infer<typeof TaskSchema>;
export type TaskAssignment = z.infer<typeof TaskAssignmentSchema>;
export type TaskHistory = z.infer<typeof TaskHistorySchema>;
export type TaskAttachment = z.infer<typeof TaskAttachmentSchema>;
export type TaskChangeLog = z.infer<typeof TaskChangeLogSchema>;
export type Tag = z.infer<typeof TagSchema>;
export type TaskTag = z.infer<typeof TaskTagSchema>;
export type NotificationPreferences = z.infer<
  typeof NotificationPreferencesSchema
>;
export type AuditLog = z.infer<typeof AuditLogSchema>;
export type HouseMemberHistory = z.infer<typeof HouseMemberHistorySchema>;

export type LoginRequest = z.infer<typeof LoginRequestSchema>;
export type RegisterRequest = z.infer<typeof RegisterRequestSchema>;
export type AuthTokens = z.infer<typeof AuthTokensSchema>;
export type AuthResponse = z.infer<typeof AuthResponseSchema>;

export type RecurrenceConfig = z.infer<typeof RecurrenceConfigSchema>;
export type CreateTaskRequest = z.infer<typeof CreateTaskRequestSchema>;
export type UpdateTaskRequest = z.infer<typeof UpdateTaskRequestSchema>;
export type CompleteTaskRequest = z.infer<typeof CompleteTaskRequestSchema>;
export type ReassignTaskRequest = z.infer<typeof ReassignTaskRequestSchema>;

export type UpdateHouseRequest = z.infer<typeof UpdateHouseRequestSchema>;
export type RemoveUserRequest = z.infer<typeof RemoveUserRequestSchema>;

export type UpdateProfileRequest = z.infer<typeof UpdateProfileRequestSchema>;
export type UpdateNotificationPreferencesRequest = z.infer<
  typeof UpdateNotificationPreferencesRequestSchema
>;

export type TaskFilters = z.infer<typeof TaskFiltersSchema>;
export type PaginationParams = z.infer<typeof PaginationParamsSchema>;
