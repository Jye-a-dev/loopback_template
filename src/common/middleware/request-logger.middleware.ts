import crypto from 'node:crypto';
import type { Middleware, MiddlewareContext } from '@loopback/rest';
import { logger } from '../logger/logger';

type Next = Parameters<Middleware>[1];

export async function requestLoggerMiddleware(
  context: MiddlewareContext,
  next: Next,
): Promise<unknown> {
  const { request, response } = context;
  const incomingId = request.headers['x-request-id'];
  const requestId =
    typeof incomingId === 'string' && incomingId.trim().length > 0
      ? incomingId.trim()
      : crypto.randomUUID();

  request.headers['x-request-id'] = requestId;
  response.setHeader('X-Request-ID', requestId);

  const startTime = process.hrtime.bigint();

  response.once('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - startTime) / 1_000_000;
    logger.info(
      {
        requestId,
        method: request.method,
        path: request.originalUrl || request.url,
        statusCode: response.statusCode,
        durationMs: Number(durationMs.toFixed(2)),
      },
      'HTTP request completed',
    );
  });

  return next();
}
