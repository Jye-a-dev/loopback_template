import { injectable } from '@loopback/core';
import { asSpecEnhancer, mergeOpenAPISpec, OASEnhancer, OpenApiSpec } from '@loopback/rest';

@injectable(asSpecEnhancer)
export class SecuritySpecEnhancer implements OASEnhancer {
  name = 'security';

  modifySpec(spec: OpenApiSpec): OpenApiSpec {
    return mergeOpenAPISpec(spec, {
      info: {
        title: 'LoopBack 4 Production Template API',
        version: '1.0.0',
        description:
          'Production-ready LoopBack 4 REST API template with TypeScript strict mode, Zod validation, Pino logging, and OpenAPI 3.0.',
      },
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
        },
      },
    });
  }
}
