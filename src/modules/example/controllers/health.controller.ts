import { api, get } from '@loopback/rest';
import { apiResponseSchema, ApiResponse, successResponse } from '../../../common';
import { env } from '../../../config/env';

export interface HealthStatusData {
  status: 'ok';
  uptime: number;
  environment: string;
  version: string;
}

@api({ basePath: env.API_PREFIX })
export class HealthController {
  @get('/health', {
    tags: ['Health'],
    summary: 'Health check endpoint',
    description: 'Returns service health status, uptime, environment, and version.',
    responses: {
      200: apiResponseSchema(
        {
          type: 'object',
          required: ['status', 'uptime', 'environment', 'version'],
          properties: {
            status: { type: 'string', example: 'ok' },
            uptime: { type: 'number', example: 12.34 },
            environment: { type: 'string', example: 'development' },
            version: { type: 'string', example: '1.0.0' },
          },
        },
        'Service is healthy',
      ),
    },
  })
  check(): ApiResponse<HealthStatusData> {
    return successResponse(
      {
        status: 'ok',
        uptime: Number(process.uptime().toFixed(2)),
        environment: env.NODE_ENV,
        version: '1.0.0',
      },
      'Service is healthy',
    );
  }
}
