import type { ResponseObject, SchemaObject } from '@loopback/rest';

export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T | null;
  message: string;
  timestamp: string;
}

export function successResponse<T>(data: T, message = 'Success'): ApiResponse<T> {
  return {
    success: true,
    data,
    message,
    timestamp: new Date().toISOString(),
  };
}

export function errorResponse(message: string, data: unknown = null): ApiResponse<unknown> {
  return {
    success: false,
    data,
    message,
    timestamp: new Date().toISOString(),
  };
}

export function apiResponseSchema(
  dataSchema: SchemaObject,
  description = 'Unified API response',
): ResponseObject {
  return {
    description,
    content: {
      'application/json': {
        schema: {
          type: 'object',
          required: ['success', 'data', 'message', 'timestamp'],
          properties: {
            success: { type: 'boolean', example: true },
            data: dataSchema,
            message: { type: 'string', example: description },
            timestamp: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
  };
}
