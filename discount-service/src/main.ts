import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Enable validation
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    transform: true,
  }));

  // Swagger configuration
  const config = new DocumentBuilder()
    .setTitle('Discount Service API')
    .setDescription('Discount microservice API documentation')
    .setVersion('1.0')
    .addTag('discounts')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  // Connect microservice with gRPC
  const protoPath = process.env.NODE_ENV === 'production'
    ? join(__dirname, 'discount/discount.proto')
    : join(__dirname, '../src/discount/discount.proto');
  
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.GRPC,
    options: {
      package: 'discount',
      protoPath: protoPath,
      url: process.env.GRPC_URL || '0.0.0.0:50051',
    },
  });

  await app.startAllMicroservices();
  
  const port = process.env.PORT || 3003;
  await app.listen(port);
  console.log(`Discount service is running on: http://localhost:${port}`);
  console.log(`Swagger documentation: http://localhost:${port}/api`);
}

bootstrap();

