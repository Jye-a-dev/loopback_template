import { BindingScope, injectable, Provider } from '@loopback/core';
import type { HandlerContext, Reject } from '@loopback/rest';
import { env } from '../../config/env';
import { AppError } from '../errors/app-error';
import { logger } from '../logger/logger';
import { errorResponse } from '../responses/api-response';

interface HttpLikeError extends Error {
  status?: number;
  statusCode?: number;
  code?: string;
  details?: unknown;
}

@injectable({ scope: BindingScope.SINGLETON })
export class AppRejectProvider implements Provider<Reject> {
  value(): Reject {
    return (context: HandlerContext, error: Error): void => {
      const { request, response } = context;
      const requestId =
        typeof request.headers['x-request-id'] === 'string'
          ? request.headers['x-request-id']
          : undefined;

      const err = error as HttpLikeError;
      let statusCode = 500;
      let message = 'Internal server error';
      let details: unknown = null;

      if (error instanceof AppError) {
        statusCode = error.statusCode;
        message = error.message;
        details = error.details ?? null;
      } else {
        const rawStatus = err.statusCode ?? err.status;
        if (err.code === 'ENTITY_NOT_FOUND') {
          statusCode = 404;
          message = err.message || 'Resource not found';
        } else if (rawStatus && rawStatus >= 400 && rawStatus < 600) {
          statusCode = rawStatus;
          message = err.message || 'Request failed';
          if (err.details !== undefined) {
            details = err.details;
          }
        } else if (env.NODE_ENV !== 'production') {
          message = err.message || message;
        }
      }

      if (statusCode >= 500) {
        logger.error(
          {
            requestId,
            method: request.method,
            path: request.originalUrl || request.url,
            statusCode,
            err: error,
          },
          'Unhandled server error',
        );
      } else {
        logger.warn(
          {
            requestId,
            method: request.method,
            path: request.originalUrl || request.url,
            statusCode,
            message,
          },
          'Request rejected',
        );
      }

      if (!response.headersSent) {
        response.status(statusCode).json(errorResponse(message, details));
      }
    };
  }
}
