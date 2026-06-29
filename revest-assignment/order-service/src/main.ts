import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({ origin: '*' });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  app.setGlobalPrefix('api/v1');

  const config = new DocumentBuilder()
    .setTitle('Order Service API')
    .setDescription('Microservice for order lifecycle management. Communicates with Product Service for stock validation.')
    .setVersion('1.0')
    .addTag('orders')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const PORT = process.env.PORT || 3002;
  await app.listen(PORT);
  console.log(`\n🚀 Order Service is running on:   http://localhost:${PORT}/api/v1`);
  console.log(`📄 Swagger Docs:                  http://localhost:${PORT}/api/docs`);
  console.log(`🔗 Product Service URL:            ${process.env.PRODUCT_SERVICE_URL || 'http://localhost:3001/api/v1'}\n`);
}

bootstrap();
