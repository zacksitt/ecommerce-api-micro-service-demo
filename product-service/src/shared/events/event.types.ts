/**
 * Event Types for Microservices Communication
 * Shared event definitions across all services
 */

export enum EventType {
  // Order Events
  ORDER_CREATED = 'order.created',
  ORDER_UPDATED = 'order.updated',
  ORDER_STATUS_CHANGED = 'order.status.changed',
  ORDER_CANCELLED = 'order.cancelled',

  // Product Events
  PRODUCT_CREATED = 'product.created',
  PRODUCT_UPDATED = 'product.updated',
  PRODUCT_DELETED = 'product.deleted',
  PRODUCT_PRICE_CHANGED = 'product.price.changed',

  // Cart Events
  CART_ITEM_ADDED = 'cart.item.added',
  CART_ITEM_REMOVED = 'cart.item.removed',
  CART_CLEARED = 'cart.cleared',

  // Customer Events
  CUSTOMER_REGISTERED = 'customer.registered',
  CUSTOMER_UPDATED = 'customer.updated',
  CUSTOMER_DEACTIVATED = 'customer.deactivated',
}

export interface BaseEvent {
  eventType: EventType;
  timestamp: Date;
  source: string; // Service name that published the event
  correlationId?: string; // For tracking related events
}

export interface OrderCreatedEvent extends BaseEvent {
  eventType: EventType.ORDER_CREATED;
  data: {
    orderId: string;
    userId: string;
    totalAmount: number;
    finalAmount: number;
    status: string;
    items: Array<{
      productId: string;
      quantity: number;
      price: number;
    }>;
  };
}

export interface OrderStatusChangedEvent extends BaseEvent {
  eventType: EventType.ORDER_STATUS_CHANGED;
  data: {
    orderId: string;
    userId: string;
    oldStatus: string;
    newStatus: string;
  };
}

export interface ProductCreatedEvent extends BaseEvent {
  eventType: EventType.PRODUCT_CREATED;
  data: {
    productId: string;
    name: string;
    price: number;
    stock: number;
  };
}

export interface ProductPriceChangedEvent extends BaseEvent {
  eventType: EventType.PRODUCT_PRICE_CHANGED;
  data: {
    productId: string;
    oldPrice: number;
    newPrice: number;
  };
}

export interface CartItemAddedEvent extends BaseEvent {
  eventType: EventType.CART_ITEM_ADDED;
  data: {
    userId: string;
    productId: string;
    quantity: number;
    price: number;
  };
}

export interface CustomerRegisteredEvent extends BaseEvent {
  eventType: EventType.CUSTOMER_REGISTERED;
  data: {
    customerId: string;
    email: string;
    firstName: string;
    lastName: string;
  };
}

export type AppEvent =
  | OrderCreatedEvent
  | OrderStatusChangedEvent
  | ProductCreatedEvent
  | ProductPriceChangedEvent
  | CartItemAddedEvent
  | CustomerRegisteredEvent;

