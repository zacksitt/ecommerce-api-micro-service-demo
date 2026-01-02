import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { DiscountClientService } from '../discount/discount-client.service';
import { OrderEventsModule } from '../events/order-events.module';
import { join } from 'path';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, OrderItem]),
    ClientsModule.register([
      {
        name: 'DISCOUNT_PACKAGE',
        transport: Transport.GRPC,
        options: {
          package: 'discount',
          protoPath: process.env.NODE_ENV === 'production'
            ? join(__dirname, '../discount/discount.proto')
            : join(__dirname, '../../src/discount/discount.proto'),
          url: process.env.DISCOUNT_GRPC_URL || 'localhost:50051',
        },
      },
    ]),
    OrderEventsModule,
  ],
  controllers: [OrderController],
  providers: [OrderService, DiscountClientService],
  exports: [OrderService],
})
export class OrderModule {}

