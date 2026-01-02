import { IsString, IsNumber, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ApplyDiscountDto {
  @ApiProperty({ description: 'Discount code to apply', example: 'SAVE20' })
  @IsString()
  code: string;

  @ApiProperty({ description: 'Amount to apply discount to', example: 200, minimum: 0 })
  @IsNumber()
  @Min(0)
  amount: number;
}

