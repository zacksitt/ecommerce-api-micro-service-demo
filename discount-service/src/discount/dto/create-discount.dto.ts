import {
  IsString,
  IsNumber,
  IsOptional,
  IsBoolean,
  IsDateString,
  Min,
  Max,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateDiscountDto {
  @ApiProperty({ description: 'Discount code', example: 'SAVE20' })
  @IsString()
  code: string;

  @ApiPropertyOptional({ description: 'Discount description', example: 'Save 20% on orders' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: 'Discount percentage (0-100)', example: 20, minimum: 0, maximum: 100 })
  @IsNumber()
  @Min(0)
  @Max(100)
  @IsOptional()
  percentage?: number;

  @ApiPropertyOptional({ description: 'Fixed discount amount', example: 50, minimum: 0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  fixedAmount?: number;

  @ApiPropertyOptional({ description: 'Is discount active', example: true, default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiPropertyOptional({ description: 'Valid from date', example: '2024-01-01T00:00:00Z' })
  @IsDateString()
  @IsOptional()
  validFrom?: Date;

  @ApiPropertyOptional({ description: 'Valid until date', example: '2024-12-31T23:59:59Z' })
  @IsDateString()
  @IsOptional()
  validUntil?: Date;

  @ApiPropertyOptional({ description: 'Usage limit', example: 1000, minimum: 0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  usageLimit?: number;

  @ApiPropertyOptional({ description: 'Minimum purchase amount', example: 100, minimum: 0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  minimumPurchaseAmount?: number;
}

