import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload, Ctx, RmqContext } from '@nestjs/microservices';
import { EventType, OrderCreatedEvent } from '../shared/events/event.types';
import { ProductService } from '../product/product.service';

/**
 * Event Consumer for Product Service
 * This service listens to order events and updates product stock
 */
@Controller()
export class ProductEventsConsumer {
  private readonly logger = new Logger(ProductEventsConsumer.name);

  constructor(private readonly productService: ProductService) {
    this.logger.log('✅ ProductEventsConsumer initialized');
    this.logger.log(`📡 Listening for event pattern: ${EventType.ORDER_CREATED}`);
    this.logger.log(`📬 Queue name will be: ${EventType.ORDER_CREATED}`);
  }

  /**
   * Listen to order created events
   * When an order is created, decrease product stock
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
      this.logger.log(`Event details: ${JSON.stringify(event, null, 2)}`);

      // Update product stock for each item in the order
      for (const item of event.data.items) {
        this.logger.log(
          `Decreasing stock for Product ${item.productId} by ${item.quantity}`,
        );
        
        try {
          const updatedProduct = await this.productService.updateStock(
            item.productId,
            item.quantity,
          );
          
          if (updatedProduct) {
            this.logger.log(
              `Stock updated for Product ${item.productId}. New stock: ${updatedProduct.stock}`,
            );
          } else {
            this.logger.warn(
              `Product ${item.productId} not found. Stock update skipped.`,
            );
          }
        } catch (error) {
          this.logger.error(
            `Failed to update stock for Product ${item.productId}: ${error.message}`,
            error.stack,
          );
          // Continue processing other items even if one fails
        }
      }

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

