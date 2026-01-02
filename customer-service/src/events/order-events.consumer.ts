import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload, Ctx, RmqContext } from '@nestjs/microservices';
import { EventType, OrderCreatedEvent } from '../shared/events/event.types';
import { CustomerService } from '../customer/customer.service';

/**
 * Event Consumer for Customer Service
 * This service listens to order events and updates customer information
 */
@Controller()
export class OrderEventsConsumer {
  private readonly logger = new Logger(OrderEventsConsumer.name);

  constructor(private readonly customerService: CustomerService) {
    this.logger.log('✅ OrderEventsConsumer initialized');
    this.logger.log(`📡 Listening for event pattern: ${EventType.ORDER_CREATED}`);
    this.logger.log(`📬 Queue name will be: ${EventType.ORDER_CREATED}`);
  }

  /**
   * Listen to order created events
   * When an order is created, we can:
   * - Send order confirmation email/notification
   * - Update customer order history
   * - Update customer statistics (total orders, total spent, etc.)
   */
  @EventPattern(EventType.ORDER_CREATED)
  async handleOrderCreated(
    @Payload() event: OrderCreatedEvent,
    @Ctx() context: RmqContext,
  ) {
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();

    try {
      this.logger.log(`[EVENT RECEIVED] Order created event: ${event.data.orderId}`);
      this.logger.log(`Customer ID: ${event.data.userId}`);
      this.logger.log(`Order Total: $${event.data.finalAmount}`);
      this.logger.log(`Event details: ${JSON.stringify(event, null, 2)}`);

      // Verify customer exists
      let customer;
      try {
        customer = await this.customerService.findOne(event.data.userId);
      } catch (error) {
        if (error.status === 404) {
          this.logger.warn(
            `Customer ${event.data.userId} not found. Order notification skipped.`,
          );
          // Still acknowledge the message - customer might have been deleted
          channel.ack(originalMsg);
          return;
        }
        throw error; // Re-throw if it's a different error
      }

      // Here you can implement:
      // 1. Send order confirmation email/notification
      // 2. Update customer order count
      // 3. Update customer total spent
      // 4. Log order in customer activity history
      // 5. Trigger loyalty program updates
      
      this.logger.log(
        `✅ Order ${event.data.orderId} processed for customer ${customer.email}`,
      );
      this.logger.log(
        `📧 Order confirmation can be sent to: ${customer.email}`,
      );
      this.logger.log(
        `💰 Customer total order value: $${event.data.finalAmount}`,
      );

      // Acknowledge the message
      channel.ack(originalMsg);
      this.logger.log(`Order ${event.data.orderId} processed successfully`);
    } catch (error) {
      this.logger.error(
        `Error processing order created event: ${error.message}`,
        error.stack,
      );
      // Reject the message and requeue
      channel.nack(originalMsg, false, true);
    }
  }
}

