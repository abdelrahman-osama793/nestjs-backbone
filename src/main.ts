import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';
import { ValidationPipe } from '@nestjs/common';
import CookieSession from 'cookie-session';

async function bootstrap() {
  // Signs the session cookie, so clients can't change it. Without it, the cookie is never sent and sessions silently don't work.
  const cookieKey = process.env.COOKIE_KEY;
  if (!cookieKey) {
    throw new Error('COOKIE_KEY is missing: add it to .env');
  }

  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  //Tells Nest to automatically validate incoming requests based on the DTOs defined in the application. 
  //The whitelist option removes any properties that are not defined in the DTO, 
  //and the transform option automatically transforms payloads to be objects typed according to their DTO classes.
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  app.use(CookieSession({
    keys: [cookieKey]
  }));

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
