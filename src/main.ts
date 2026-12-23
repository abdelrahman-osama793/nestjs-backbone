import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  //Tells Nest to automatically validate incoming requests based on the DTOs defined in the application. 
  //The whitelist option removes any properties that are not defined in the DTO, 
  //and the transform option automatically transforms payloads to be objects typed according to their DTO classes.
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
