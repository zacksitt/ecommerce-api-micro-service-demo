import { IsNumber, Min, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateItemDto {
  @ApiProperty({ description: 'Updated quantity', example: 3, minimum: 1 })
  @IsNumber()
  @Min(1)
  quantity: number;

  @ApiPropertyOptional({ description: 'Updated price per item', example: 29.99, minimum: 0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  price?: number;
}

