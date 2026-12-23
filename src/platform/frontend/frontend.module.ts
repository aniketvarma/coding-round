import { existsSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { Logger, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ServeStaticModule,
  type ServeStaticModuleOptions,
} from '@nestjs/serve-static';
import type { Response } from 'express';
import type { Env } from '../config/env.schema.js';
import { API_PREFIX } from '../http/api-prefix.js';

// The longest lifetime browsers honour. Safe because Vite names every file in assets/ after a hash of its
// contents, so a changed file arrives under a new name instead of replacing a cached one.
const ONE_YEAR_SECONDS = 365 * 24 * 60 * 60;

const logger = new Logger('FrontendModule');

function frontendOptions(
  config: ConfigService<Env, true>,
): ServeStaticModuleOptions[] {
  const rootPath = resolve(config.get('FRONTEND_DIR', { infer: true }));
  if (!existsSync(join(rootPath, 'index.html'))) {
    // Normal in development, where Vite serves the frontend and forwards /api here.
    logger.log(`No frontend build in ${rootPath}; serving the API only.`);
    return [];
  }

  const assetsDir = join(rootPath, 'assets') + sep;
  return [
    {
      rootPath,
      // Every other unknown path gets index.html, so a refresh on /problems/two-sum still loads the app. These
      // two stay 404s: a client calling a wrong API route wants JSON, and a <script> tag can't run a page.
      exclude: [`/${API_PREFIX}/{*path}`, '/assets/{*path}'],
      serveStaticOptions: {
        setHeaders: (res: Response, path: string) => {
          res.setHeader(
            'Cache-Control',
            path.startsWith(assetsDir)
              ? `public, max-age=${ONE_YEAR_SECONDS}, immutable`
              : // index.html names the current asset files, so browsers must check for a new one on every visit.
                'no-cache',
          );
        },
      },
    },
  ];
}

@Module({
  imports: [
    ServeStaticModule.forRootAsync({
      inject: [ConfigService],
      useFactory: frontendOptions,
    }),
  ],
})
export class FrontendModule {}
