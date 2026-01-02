import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export enum OrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  PROCESSING = 'processing',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
}

export class UpdateOrderDto {
  @ApiPropertyOptional({ 
    description: 'Order status', 
    enum: OrderStatus,
    example: OrderStatus.CONFIRMED 
  })
  @IsEnum(OrderStatus)
  @IsOptional()
  status?: OrderStatus;

  @ApiPropertyOptional({ description: 'Shipping address', example: '123 Main St, City, Country' })
  @IsString()
  @IsOptional()
  shippingAddress?: string;
}

