import type { Middleware, MiddlewareContext } from '@loopback/rest';
import { env } from '../../config/env';

type Next = Parameters<Middleware>[1];

export async function securityHeadersMiddleware(
  context: MiddlewareContext,
  next: Next,
): Promise<unknown> {
  const { response } = context;

  response.removeHeader('X-Powered-By');
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('X-Frame-Options', 'DENY');
  response.setHeader('X-XSS-Protection', '0');
  response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
  response.setHeader('Cross-Origin-Opener-Policy', 'same-origin');

  if (env.NODE_ENV === 'production') {
    response.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }

  return next();
}
