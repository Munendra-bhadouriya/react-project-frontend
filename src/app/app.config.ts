import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';

import { routes } from './app.routes';

/**
 * Standalone app config (Angular 17+).
 * Replaces the old NgModule-based bootstrap.
 *
 * - provideRouter: makes the router work
 * - provideHttpClient: makes HttpClient injectable in services
 *
 * No interceptors, no auth — every endpoint is public.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient()
  ]
};
