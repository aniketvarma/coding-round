import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import type { Env } from './platform/config/env.schema.js';
import { API_PREFIX } from './platform/http/api-prefix.js';

// HTTP-level setup. main.ts and the e2e tests both call it, so tests run the production wiring.
export function configureApp(app: INestApplication): void {
  const config: ConfigService<Env, true> = app.get(ConfigService);
  const isProduction = config.get('NODE_ENV', { infer: true }) === 'production';

  // /health stays outside /api: the load balancer and the CI smoke test call it there, and no browser does.
  app.setGlobalPrefix(API_PREFIX, { exclude: ['health'] });

  app.use(
    helmet({
      // Safari applies upgrade-insecure-requests even to http://localhost, which breaks /docs in development.
      contentSecurityPolicy: isProduction
        ? undefined
        : { directives: { upgradeInsecureRequests: null } },
    }),
  );

  app.use(cookieParser());

  app.enableCors({
    origin: config.get('CORS_ORIGINS', { infer: true }),

    // Browsers show cross-origin JavaScript only a few safelisted response headers; others must be listed here.
    exposedHeaders: ['Location'],
  });

  if (!isProduction) {
    const document = SwaggerModule.createDocument(
      app,
      new DocumentBuilder()
        .setTitle('ai-mock-interview API')
        .setVersion('0.1.0')
        .build(),
    );
    // Under /api with the routes it documents, so every path outside /api belongs to the frontend.
    SwaggerModule.setup(`${API_PREFIX}/docs`, app, document);
  }
}
