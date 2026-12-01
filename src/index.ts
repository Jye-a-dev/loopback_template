import 'reflect-metadata';
import { AppApplication, ApplicationConfig } from './application';
import { logger } from './common';
import { env } from './config/env';

export * from './application';

export async function main(options: ApplicationConfig = {}): Promise<AppApplication> {
  const app = new AppApplication(options);
  await app.boot();
  await app.start();

  const url = app.restServer.url ?? `http://0.0.0.0:${env.PORT}`;
  logger.info(
    {
      environment: env.NODE_ENV,
      port: env.PORT,
      apiPrefix: env.API_PREFIX,
      swaggerPath: env.SWAGGER_PATH,
    },
    `Server is running at ${url} (Docs: ${url}${env.SWAGGER_PATH})`,
  );

  let isShuttingDown = false;
  const shutdown = async (signal: NodeJS.Signals): Promise<void> => {
    if (isShuttingDown) {
      return;
    }
    isShuttingDown = true;
    logger.info({ signal }, 'Received shutdown signal, closing HTTP server gracefully...');
    try {
      await app.stop();
      logger.info('Server stopped cleanly.');
      process.exit(0);
    } catch (error) {
      logger.error({ err: error }, 'Error during graceful shutdown');
      process.exit(1);
    }
  };

  process.once('SIGINT', () => {
    void shutdown('SIGINT');
  });
  process.once('SIGTERM', () => {
    void shutdown('SIGTERM');
  });

  return app;
}

if (require.main === module) {
  main().catch((err: unknown) => {
    logger.fatal({ err }, 'Cannot start the application');
    process.exit(1);
  });
}
