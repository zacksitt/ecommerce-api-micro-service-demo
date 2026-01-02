import { IsNumber, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateCartItemDto {
  @ApiProperty({ description: 'Updated quantity', example: 3, minimum: 1 })
  @IsNumber()
  @Min(1)
  quantity: number;
}

