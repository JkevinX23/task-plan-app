import { z } from 'zod';
import {
  PASSWORD_MIN_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_UPPERCASE_REGEX,
  PASSWORD_LOWERCASE_REGEX,
  PASSWORD_NUMBER_REGEX,
  PASSWORD_SPECIAL_CHAR_REGEX,
  EMAIL_MAX_LENGTH,
} from '@/constants/validation';

/**
 * Strong password schema matching backend validation
 * - Minimum 8 characters
 * - At least one uppercase letter
 * - At least one lowercase letter
 * - At least one number
 * - At least one special character
 */
export const strongPasswordSchema = z
  .string()
  .min(
    PASSWORD_MIN_LENGTH,
    `Senha deve ter no mínimo ${PASSWORD_MIN_LENGTH} caracteres`
  )
  .max(
    PASSWORD_MAX_LENGTH,
    `Senha deve ter no máximo ${PASSWORD_MAX_LENGTH} caracteres`
  )
  .refine(password => PASSWORD_UPPERCASE_REGEX.test(password), {
    message: 'Senha deve conter pelo menos uma letra maiúscula',
  })
  .refine(password => PASSWORD_LOWERCASE_REGEX.test(password), {
    message: 'Senha deve conter pelo menos uma letra minúscula',
  })
  .refine(password => PASSWORD_NUMBER_REGEX.test(password), {
    message: 'Senha deve conter pelo menos um número',
  })
  .refine(password => PASSWORD_SPECIAL_CHAR_REGEX.test(password), {
    message: 'Senha deve conter pelo menos um caractere especial (!@#$%^&*)',
  });

/**
 * Email schema with sanitization matching backend validation
 */
export const emailSchema = z
  .string()
  .email('Email inválido')
  .max(
    EMAIL_MAX_LENGTH,
    `Email deve ter no máximo ${EMAIL_MAX_LENGTH} caracteres`
  )
  .transform(email => email.toLowerCase().trim())
  .refine(email => {
    // Basic domain validation
    const domain = email.split('@')[1];
    return domain && domain.includes('.');
  }, 'Email com domínio inválido');

/**
 * API Validation Error type
 */
export interface ValidationErrors {
  [field: string]: string[];
}

/**
 * Extract validation errors from API error response
 */
export function extractValidationErrors(error: any): ValidationErrors | null {
  if (error?.response?.status === 422 && error?.response?.data?.errors) {
    return error.response.data.errors as ValidationErrors;
  }
  return null;
}

/**
 * Get all error messages for a specific field
 */
export function getFieldErrors(
  validationErrors: ValidationErrors | null,
  fieldName: string
): string[] {
  if (!validationErrors || !validationErrors[fieldName]) {
    return [];
  }
  return validationErrors[fieldName];
}

/**
 * Get the first error message for a specific field
 */
export function getFirstFieldError(
  validationErrors: ValidationErrors | null,
  fieldName: string
): string | undefined {
  const errors = getFieldErrors(validationErrors, fieldName);
  return errors.length > 0 ? errors[0] : undefined;
}

/**
 * Format API error message for user display
 */
export function formatApiError(error: any): string {
  // Check for validation errors first
  const validationErrors = extractValidationErrors(error);
  if (validationErrors) {
    // Get first error from first field
    const firstField = Object.keys(validationErrors)[0];
    if (firstField) {
      const firstError = validationErrors[firstField]?.[0];
      if (firstError) {
        return firstError;
      }
    }
  }

  // Check for error message in response
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }

  // Check for error message in error object
  if (error?.message) {
    return error.message;
  }

  // Default error message
  return 'Ocorreu um erro. Tente novamente.';
}

/**
 * Check if password meets all requirements
 */
export function checkPasswordRequirements(password: string) {
  return {
    minLength: password.length >= PASSWORD_MIN_LENGTH,
    hasUppercase: PASSWORD_UPPERCASE_REGEX.test(password),
    hasLowercase: PASSWORD_LOWERCASE_REGEX.test(password),
    hasNumber: PASSWORD_NUMBER_REGEX.test(password),
    hasSpecialChar: PASSWORD_SPECIAL_CHAR_REGEX.test(password),
  };
}

/**
 * Calculate password strength (0-100)
 */
export function calculatePasswordStrength(password: string): number {
  if (!password) return 0;

  const requirements = checkPasswordRequirements(password);
  const requirementsMet = Object.values(requirements).filter(Boolean).length;
  const totalRequirements = Object.keys(requirements).length;

  return Math.round((requirementsMet / totalRequirements) * 100);
}
