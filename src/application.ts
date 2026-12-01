import path from 'node:path';
import { BootMixin } from '@loopback/boot';
import { ApplicationConfig, createBindingFromClass } from '@loopback/core';
import { RepositoryMixin } from '@loopback/repository';
import { RestApplication, RestBindings, RestMiddlewareGroups } from '@loopback/rest';
import { RestExplorerBindings, RestExplorerComponent } from '@loopback/rest-explorer';
import { ServiceMixin } from '@loopback/service-proxy';
import {
  AppRejectProvider,
  createRateLimitMiddleware,
  requestLoggerMiddleware,
  securityHeadersMiddleware,
  SecuritySpecEnhancer,
} from './common';
import { env } from './config/env';
import { AppSequence } from './sequence';

export { ApplicationConfig };

function resolveCorsOrigin(corsOrigin: string): string | string[] {
  if (corsOrigin === '*') {
    return '*';
  }
  return corsOrigin
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

export class AppApplication extends BootMixin(ServiceMixin(RepositoryMixin(RestApplication))) {
  constructor(options: ApplicationConfig = {}) {
    const restOptions = {
      host: '0.0.0.0',
      port: env.PORT,
      cors: {
        origin: resolveCorsOrigin(env.CORS_ORIGIN),
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
        preflightContinue: false,
        optionsSuccessStatus: 204,
        credentials: env.CORS_ORIGIN !== '*',
      },
      openApiSpec: {
        setServersFromRequest: true,
        endpointMapping: {
          '/openapi.json': { version: '3.0.0', format: 'json' },
          [`${env.SWAGGER_PATH}-json`]: { version: '3.0.0', format: 'json' },
          '/openapi.yaml': { version: '3.0.0', format: 'yaml' },
        },
      },
      gracePeriodForClose: 5000,
    };

    super({
      ...options,
      rest: {
        ...restOptions,
        ...(options.rest ?? {}),
      },
    });

    // Register custom sequence & unified error handler
    this.sequence(AppSequence);
    this.bind(RestBindings.SequenceActions.REJECT).toProvider(AppRejectProvider);

    // Register OpenAPI security & metadata enhancer
    this.add(createBindingFromClass(SecuritySpecEnhancer));

    // Register global middlewares
    this.middleware(securityHeadersMiddleware, { group: RestMiddlewareGroups.CORS });
    this.middleware(requestLoggerMiddleware, { group: RestMiddlewareGroups.CORS });
    this.middleware(createRateLimitMiddleware(), { group: RestMiddlewareGroups.MIDDLEWARE });

    // Configure Swagger UI Explorer outside API_PREFIX
    this.configure(RestExplorerBindings.COMPONENT).to({
      path: env.SWAGGER_PATH,
      indexTitle: 'LoopBack 4 API Docs',
    });
    this.component(RestExplorerComponent);

    // Configure @loopback/boot for feature-based modules (works for both tsx and compiled js)
    const runtimeExt = path.extname(__filename) === '.ts' ? '.ts' : '.js';
    this.projectRoot = __dirname;
    this.bootOptions = {
      controllers: {
        dirs: ['controllers', 'modules'],
        extensions: [`.controller${runtimeExt}`],
        nested: true,
      },
      services: {
        dirs: ['services', 'modules'],
        extensions: [`.service${runtimeExt}`],
        nested: true,
      },
    };
  }
}
