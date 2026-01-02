import { Injectable, Inject, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { BaseEvent, AppEvent } from './event.types';

@Injectable()
export class EventPublisherService {
  private readonly logger = new Logger(EventPublisherService.name);

  constructor(
    @Inject('RABBITMQ_SERVICE') private readonly client: ClientProxy,
  ) {}

  /**
   * Publish an event to RabbitMQ
   * @param event - Event to publish
   * @param pattern - RabbitMQ routing pattern (default: event.eventType)
   */
  async publish<T extends BaseEvent>(
    event: T,
    pattern?: string,
  ): Promise<void> {
    try {
      const routingPattern = pattern || event.eventType;
      
      this.logger.log(
        `Publishing event: ${event.eventType} with routing key: ${routingPattern}`,
      );

      // Use emit with routing pattern
      // Events are published to 'ecommerce_events' topic exchange with routing key matching the pattern
      // All queues bound to this exchange with matching routing keys will receive the message
      this.client.emit(routingPattern, event);

      this.logger.log(
        `✅ Event ${event.eventType} published to exchange 'ecommerce_events' with routing key: ${routingPattern}`,
      );
    } catch (error) {
      const errorMessage = error.message || String(error);
      this.logger.error(
        `Failed to publish event ${event.eventType}: ${errorMessage}`,
      );
      
      if (errorMessage.includes('406') || errorMessage.includes('PRECONDITION_FAILED')) {
        this.logger.warn(
          'RabbitMQ queue configuration conflict. Delete existing queue or restart RabbitMQ.',
        );
      } else {
        this.logger.warn(
          'Event publishing failed. This may be due to RabbitMQ not being available.',
        );
        this.logger.warn(
          'To enable event messaging, start RabbitMQ: docker-compose up rabbitmq',
        );
      }
      // Don't throw error - allow service to continue even if events fail
      // In production, you might want to use a dead letter queue or retry mechanism
    }
  }

  /**
   * Publish multiple events
   */
  async publishBatch(events: AppEvent[]): Promise<void> {
    for (const event of events) {
      await this.publish(event);
    }
  }
}

