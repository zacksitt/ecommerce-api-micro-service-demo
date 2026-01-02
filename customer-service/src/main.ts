import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Enable validation
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    transform: true,
  }));

  // Swagger configuration
  const config = new DocumentBuilder()
    .setTitle('Customer Service API')
    .setDescription('Customer microservice API documentation')
    .setVersion('1.0')
    .addTag('customers')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  // Connect microservice for RabbitMQ event consumption
  try {
    app.connectMicroservice<MicroserviceOptions>({
      transport: Transport.RMQ,
      options: {
        urls: [
          process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672',
        ],
        // Don't specify queue - let NestJS RMQ create queues automatically based on @EventPattern
        // This ensures queues are properly bound to event patterns
        queueOptions: {
          durable: true,
          autoDelete: false,
        },
        socketOptions: {
          heartbeatIntervalInSeconds: 60,
          reconnectTimeInSeconds: 5,
        },
        // Prefetch count for message distribution
        prefetchCount: 10,
        // Use persistent messages
        persistent: true,
        // No ack mode - we handle acknowledgments manually in the consumer
        noAck: false,
      },
    });

    await app.startAllMicroservices();
    console.log('✅ RabbitMQ microservice connected successfully');
    console.log('📬 Queues will be created automatically based on @EventPattern decorators');
    console.log('🎯 Listening for event pattern: order.created');
    console.log('💡 Events published with pattern "order.created" will be consumed');
  } catch (error) {
    const errorMessage = error.message || String(error);
    if (errorMessage.includes('406') || errorMessage.includes('PRECONDITION_FAILED')) {
      console.error('RabbitMQ queue already exists with different properties.');
      console.error('Solution options:');
      console.error('  1. Delete the queue in RabbitMQ Management UI: http://localhost:15672');
      console.error('  2. Restart RabbitMQ: docker-compose restart rabbitmq');
      console.error('  3. Use a different queue name via RABBITMQ_CUSTOMER_QUEUE env variable');
      console.warn('Customer service will continue without event consumption.');
    } else {
      console.error('Failed to connect to RabbitMQ:', errorMessage);
      console.warn('Customer service will continue without event consumption.');
      console.warn('To enable event consumption, start RabbitMQ: docker-compose up rabbitmq');
    }
  }
  
  const port = process.env.PORT || 3005;
  await app.listen(port);
  console.log(`Customer service is running on: http://localhost:${port}`);
  console.log(`Swagger documentation: http://localhost:${port}/api`);
}

bootstrap();

