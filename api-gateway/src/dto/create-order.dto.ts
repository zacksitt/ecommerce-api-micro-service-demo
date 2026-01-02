import {
  IsString,
  IsNumber,
  IsOptional,
  IsArray,
  ValidateNested,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateOrderItemDto {
  @ApiProperty({ description: 'Product ID', example: 'product-123' })
  @IsString()
  productId: string;

  @ApiProperty({ description: 'Product name', example: 'Laptop Pro 15' })
  @IsString()
  productName: string;

  @ApiProperty({ description: 'Price per item', example: 1299.99, minimum: 0 })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ description: 'Quantity', example: 2, minimum: 1 })
  @IsNumber()
  @Min(1)
  quantity: number;
}

export class CreateOrderDto {
  @ApiProperty({ description: 'User ID', example: 'user-123' })
  @IsString()
  userId: string;

  @ApiProperty({ description: 'Order items', type: [CreateOrderItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items: CreateOrderItemDto[];

  @ApiPropertyOptional({ description: 'Discount code', example: 'SAVE20' })
  @IsString()
  @IsOptional()
  discountCode?: string;

  @ApiPropertyOptional({ description: 'Shipping address', example: '123 Main St, City, Country' })
  @IsString()
  @IsOptional()
  shippingAddress?: string;

  @ApiPropertyOptional({ description: 'Billing address', example: '123 Main St, City, Country' })
  @IsString()
  @IsOptional()
  billingAddress?: string;
}

