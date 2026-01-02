import { IsString, IsNumber, IsOptional, IsBoolean, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiPropertyOptional({ description: 'Product ID (if not provided, will use MongoDB _id)', example: 'product-123' })
  @IsString()
  @IsOptional()
  productId?: string;

  @ApiProperty({ description: 'Product name', example: 'Laptop Pro 15' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ description: 'Product description', example: 'High-performance laptop' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Product price', example: 1299.99, minimum: 0 })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ description: 'Stock quantity', example: 50, minimum: 0 })
  @IsNumber()
  @Min(0)
  stock: number;

  @ApiPropertyOptional({ description: 'Product category', example: 'Electronics' })
  @IsString()
  @IsOptional()
  category?: string;

  @ApiPropertyOptional({ description: 'Product image URL', example: 'https://example.com/image.jpg' })
  @IsString()
  @IsOptional()
  imageUrl?: string;

  @ApiPropertyOptional({ description: 'Is product active', example: true, default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

