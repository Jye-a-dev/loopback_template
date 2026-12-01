import type { z } from 'zod';
import { ValidationError } from '../errors/app-error';

export function validateWithZod<T>(schema: z.ZodType<T>, payload: unknown): T {
  const result = schema.safeParse(payload);
  if (!result.success) {
    const formattedIssues = result.error.issues.map((issue) => ({
      field: issue.path.join('.') || 'body',
      message: issue.message,
      code: issue.code,
    }));
    throw new ValidationError('Request validation failed', formattedIssues);
  }
  return result.data;
}
