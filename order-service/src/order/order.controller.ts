import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { OrderStatus } from './entities/order.entity';
import { CurrentUser } from './decorators/user.decorator';
import {
  CreateOrderDocumentation,
  GetUserOrdersDocumentation,
  GetOrdersByUserIdDocumentation,
  GetOrderByIdDocumentation,
  UpdateOrderDocumentation,
  UpdateOrderStatusDocumentation,
  DeleteOrderDocumentation,
} from './documentations/order.swagger';

@ApiTags('orders')
@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  @CreateOrderDocumentation()
  create(@Body() createOrderDto: CreateOrderDto, @CurrentUser() user: any) {
    if (!user || !user.userId) {
      throw new UnauthorizedException('User information is required');
    }
    // Override userId with authenticated user's ID
    const orderData = { ...createOrderDto, userId: user.userId };
    return this.orderService.create(orderData);
  }

  @Get()
  @GetUserOrdersDocumentation()
  findAll(@CurrentUser() user: any) {
    if (!user || !user.userId) {
      throw new UnauthorizedException('User information is required');
    }
    return this.orderService.findByUserId(user.userId);
  }

  @Get('user/:userId')
  @GetOrdersByUserIdDocumentation()
  findByUserId(@Param('userId') userId: string, @CurrentUser() user: any) {
    if (!user || !user.userId) {
      throw new UnauthorizedException('User information is required');
    }
    // Ensure user can only access their own orders
    if (user.userId !== userId) {
      throw new ForbiddenException('You can only access your own orders');
    }
    return this.orderService.findByUserId(userId);
  }

  @Get(':id')
  @GetOrderByIdDocumentation()
  async findOne(@Param('id') id: string, @CurrentUser() user: any) {
    if (!user || !user.userId) {
      throw new UnauthorizedException('User information is required');
    }
    const order = await this.orderService.findOne(id);
    // Ensure user can only access their own orders
    if (order.userId !== user.userId) {
      throw new ForbiddenException('You can only access your own orders');
    }
    return order;
  }

  @Patch(':id')
  @UpdateOrderDocumentation()
  async update(@Param('id') id: string, @Body() updateOrderDto: UpdateOrderDto, @CurrentUser() user: any) {
    if (!user || !user.userId) {
      throw new UnauthorizedException('User information is required');
    }
    const order = await this.orderService.findOne(id);
    // Ensure user can only update their own orders
    if (order.userId !== user.userId) {
      throw new ForbiddenException('You can only update your own orders');
    }
    return this.orderService.update(id, updateOrderDto);
  }

  @Patch(':id/status')
  @UpdateOrderStatusDocumentation()
  async updateStatus(
    @Param('id') id: string,
    @Body('status') status: OrderStatus,
    @CurrentUser() user: any,
  ) {
    if (!user || !user.userId) {
      throw new UnauthorizedException('User information is required');
    }
    const order = await this.orderService.findOne(id);
    // Ensure user can only update their own orders
    if (order.userId !== user.userId) {
      throw new ForbiddenException('You can only update your own orders');
    }
    return this.orderService.updateStatus(id, status);
  }

  @Delete(':id')
  @DeleteOrderDocumentation()
  remove(@Param('id') id: string) {
    return this.orderService.remove(id);
  }
}

