import { IsString, IsNumber, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddItemAggregatedDto {
  @ApiProperty({ 
    description: 'Product ID', 
    example: 'product-123',
    required: true 
  })
  @IsString()
  productId: string;

  @ApiProperty({ 
    description: 'Quantity to add', 
    example: 2, 
    minimum: 1,
    required: true 
  })
  @IsNumber()
  @Min(1)
  quantity: number;
}

