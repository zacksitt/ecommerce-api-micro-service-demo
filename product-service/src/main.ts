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
    .setTitle('Product Service API')
    .setDescription('Product microservice API documentation')
    .setVersion('1.0')
    .addTag('products')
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
        // Use service-specific queue name so each service gets its own queue
        // Bind to topic exchange to receive messages with matching routing keys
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
    console.log('📬 Queue: product_service_order_events');
    console.log('📡 Exchange: ecommerce_events (topic)');
    console.log('🎯 Listening for event pattern: order.created');
    console.log('💡 Events published with routing key "order.created" will be consumed');
  } catch (error) {
    const errorMessage = error.message || String(error);
    if (errorMessage.includes('406') || errorMessage.includes('PRECONDITION_FAILED')) {
      console.error('RabbitMQ queue already exists with different properties.');
      console.error('Solution options:');
      console.error('  1. Delete the queue in RabbitMQ Management UI: http://localhost:15672');
      console.error('  2. Restart RabbitMQ: docker-compose restart rabbitmq');
      console.error('  3. Use a different queue name via RABBITMQ_PRODUCT_QUEUE env variable');
      console.error('Queue name:', process.env.RABBITMQ_PRODUCT_QUEUE || 'product_service_events');
      console.warn('Product service will continue without event consumption.');
    } else {
      console.error('Failed to connect to RabbitMQ:', errorMessage);
      console.warn('Product service will continue without event consumption.');
      console.warn('To enable event consumption, start RabbitMQ: docker-compose up rabbitmq');
    }
  }
  
  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log(`Product service is running on: http://localhost:${port}`);
  console.log(`Swagger documentation: http://localhost:${port}/api`);
}

bootstrap();

