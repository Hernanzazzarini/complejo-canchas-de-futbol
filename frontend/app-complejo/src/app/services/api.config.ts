import { isDevMode } from '@angular/core';

/**
 * URL base de la API NestJS. Un solo lugar para cambiarla al publicar.
 *
 * En desarrollo los pedidos van al mismo origen que la página (`/backend`) y
 * `ng serve` los reenvía a la API según `proxy.conf.json`. Así no hay CORS ni
 * diferencias entre `localhost` y `127.0.0.1`, que Safari no trata igual.
 */
export const API_URL = isDevMode() ? '/backend' : 'http://localhost:3000';
