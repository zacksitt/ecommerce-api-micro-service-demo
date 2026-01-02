import { Injectable } from '@nestjs/common';
import { EventPublisherService } from '../shared/events/event-publisher.service';
import { EventType, OrderCreatedEvent, OrderStatusChangedEvent } from '../shared/events/event.types';
import { Order, OrderStatus } from '../order/entities/order.entity';

@Injectable()
export class OrderEventsService {
  constructor(private readonly eventPublisher: EventPublisherService) {}

  async publishOrderCreated(order: Order): Promise<void> {
    const event: OrderCreatedEvent = {
      eventType: EventType.ORDER_CREATED,
      timestamp: new Date(),
      source: 'order-service',
      correlationId: order.id,
      data: {
        orderId: order.id,
        userId: order.userId,
        totalAmount: order.totalAmount,
        finalAmount: order.finalAmount,
        status: order.status,
        items: order.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          price: item.price,
        })),
      },
    };

    console.log(`[OrderEventsService] Publishing ORDER_CREATED event for order: ${order.id}`);
    console.log(`[OrderEventsService] Event will be sent to queue: ${EventType.ORDER_CREATED}`);
    await this.eventPublisher.publish(event);
    console.log(`[OrderEventsService] Event published successfully`);
  }

  async publishOrderStatusChanged(
    orderId: string,
    userId: string,
    oldStatus: OrderStatus,
    newStatus: OrderStatus,
  ): Promise<void> {
    const event: OrderStatusChangedEvent = {
      eventType: EventType.ORDER_STATUS_CHANGED,
      timestamp: new Date(),
      source: 'order-service',
      correlationId: orderId,
      data: {
        orderId,
        userId,
        oldStatus,
        newStatus,
      },
    };

    await this.eventPublisher.publish(event);
  }
}

