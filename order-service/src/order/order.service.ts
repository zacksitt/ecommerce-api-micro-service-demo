import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order, OrderStatus } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { DiscountClientService } from '../discount/discount-client.service';
import { OrderEventsService } from '../events/order-events.service';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private orderItemRepository: Repository<OrderItem>,
    private discountClientService: DiscountClientService,
    private orderEventsService: OrderEventsService,
  ) {}

  async create(createOrderDto: CreateOrderDto): Promise<Order> {
    // Calculate totals
    const items = createOrderDto.items.map((item) => {
      const orderItem = this.orderItemRepository.create({
        productId: item.productId,
        productName: item.productName,
        price: item.price,
        quantity: item.quantity,
        subtotal: item.price * item.quantity,
      });
      return orderItem;
    });

    const totalAmount = items.reduce((sum, item) => sum + item.subtotal, 0);
    
    // Call discount service via gRPC if discount code is provided
    let discountAmount = 0;
    let finalAmount = totalAmount;
    
    if (createOrderDto.discountCode) {
      try {
        const discountResult = await this.discountClientService.applyDiscount(
          createOrderDto.discountCode,
          totalAmount,
        );
        discountAmount = discountResult.discountAmount;
        finalAmount = discountResult.finalAmount;
      } catch (error) {
        console.error('Error applying discount:', error);
        // Continue with order creation even if discount fails
      }
    }

    const order = this.orderRepository.create({
      userId: createOrderDto.userId,
      items,
      totalAmount,
      discountAmount,
      finalAmount,
      discountCode: createOrderDto.discountCode,
      shippingAddress: createOrderDto.shippingAddress,
      billingAddress: createOrderDto.billingAddress,
      status: OrderStatus.PENDING,
    });

    const savedOrder = await this.orderRepository.save(order);

    // Publish order created event
    await this.orderEventsService.publishOrderCreated(savedOrder);

    return savedOrder;
  }

  async findAll(): Promise<Order[]> {
    return this.orderRepository.find({
      relations: ['items'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: ['items'],
    });
    if (!order) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }
    return order;
  }

  async findByUserId(userId: string): Promise<Order[]> {
    return this.orderRepository.find({
      where: { userId },
      relations: ['items'],
      order: { createdAt: 'DESC' },
    });
  }

  async update(id: string, updateOrderDto: UpdateOrderDto): Promise<Order> {
    const order = await this.findOne(id);
    Object.assign(order, updateOrderDto);
    return this.orderRepository.save(order);
  }

  async remove(id: string): Promise<void> {
    const result = await this.orderRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }
  }

  async updateStatus(id: string, status: OrderStatus): Promise<Order> {
    const order = await this.findOne(id);
    const oldStatus = order.status;
    order.status = status;
    const updatedOrder = await this.orderRepository.save(order);

    // Publish order status changed event
    await this.orderEventsService.publishOrderStatusChanged(
      id,
      order.userId,
      oldStatus,
      status,
    );

    return updatedOrder;
  }
}

