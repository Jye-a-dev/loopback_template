import type { Middleware, MiddlewareContext } from '@loopback/rest';
import { env } from '../../config/env';
import { TooManyRequestsError } from '../errors/app-error';

type Next = Parameters<Middleware>[1];

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

export interface RateLimitOptions {
  windowMs?: number;
  maxRequests?: number;
}

export function createRateLimitMiddleware(options: RateLimitOptions = {}) {
  const windowMs = options.windowMs ?? 60_000;
  const maxRequests = options.maxRequests ?? 100;
  const store = new Map<string, RateLimitEntry>();

  return async function rateLimitMiddleware(
    context: MiddlewareContext,
    next: Next,
  ): Promise<unknown> {
    const { request, response } = context;
    const path = request.path || request.url;

    // Do not rate-limit Swagger UI or OpenAPI spec endpoints
    if (path.startsWith(env.SWAGGER_PATH) || path === '/openapi.json' || path === '/openapi.yaml') {
      return next();
    }

    const now = Date.now();
    const clientIp =
      (typeof request.headers['x-forwarded-for'] === 'string'
        ? request.headers['x-forwarded-for'].split(',')[0]?.trim()
        : undefined) ??
      request.ip ??
      request.socket.remoteAddress ??
      'unknown';

    const existing = store.get(clientIp);
    const entry: RateLimitEntry =
      !existing || existing.resetAt <= now ? { count: 1, resetAt: now + windowMs } : existing;

    if (existing && existing.resetAt > now) {
      entry.count += 1;
    }

    store.set(clientIp, entry);

    // Opportunistic cleanup of expired entries
    if (store.size > 5_000) {
      for (const [key, val] of store.entries()) {
        if (val.resetAt <= now) {
          store.delete(key);
        }
      }
    }

    const remaining = Math.max(0, maxRequests - entry.count);
    const resetSeconds = Math.ceil(entry.resetAt / 1000);

    response.setHeader('X-RateLimit-Limit', String(maxRequests));
    response.setHeader('X-RateLimit-Remaining', String(remaining));
    response.setHeader('X-RateLimit-Reset', String(resetSeconds));

    if (entry.count > maxRequests) {
      throw new TooManyRequestsError('Rate limit exceeded. Please try again later.');
    }

    return next();
  };
}
