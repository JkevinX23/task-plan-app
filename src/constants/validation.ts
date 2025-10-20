/**
 * Validation constants shared between schemas
 * These constants match the backend validation rules
 */

// Password validation
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 100;
export const PASSWORD_REQUIREMENTS = [
  'Mínimo 8 caracteres',
  'Pelo menos uma letra maiúscula',
  'Pelo menos uma letra minúscula',
  'Pelo menos um número',
  'Pelo menos um caractere especial (!@#$%^&*)',
];

// Name validation
export const NAME_MIN_LENGTH = 2;
export const NAME_MAX_LENGTH = 100;

// Email validation
export const EMAIL_MAX_LENGTH = 255;

// House validation
export const HOUSE_NAME_MIN_LENGTH = 2;
export const HOUSE_NAME_MAX_LENGTH = 100;
export const HOUSE_DESCRIPTION_MAX_LENGTH = 500;

// Task validation
export const TASK_TITLE_MIN_LENGTH = 2;
export const TASK_TITLE_MAX_LENGTH = 200;
export const TASK_DESCRIPTION_MAX_LENGTH = 2000;

// Tag validation
export const TAG_NAME_MIN_LENGTH = 1;
export const TAG_NAME_MAX_LENGTH = 50;
export const TAG_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

// Bio validation
export const BIO_MAX_LENGTH = 500;

// Invite code validation
export const INVITE_CODE_MIN_LENGTH = 8;

// Password regex patterns
export const PASSWORD_UPPERCASE_REGEX = /[A-Z]/;
export const PASSWORD_LOWERCASE_REGEX = /[a-z]/;
export const PASSWORD_NUMBER_REGEX = /[0-9]/;
export const PASSWORD_SPECIAL_CHAR_REGEX = /[^A-Za-z0-9]/;
