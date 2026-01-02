import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { DiscountService } from './discount.service';
import { ApplyDiscountDto } from './dto/apply-discount.dto';

@Controller()
export class DiscountGrpcController {
  constructor(private readonly discountService: DiscountService) {}

  @GrpcMethod('DiscountService', 'ApplyDiscount')
  async applyDiscount(data: { code: string; amount: number }) {
    const applyDiscountDto: ApplyDiscountDto = {
      code: data.code,
      amount: data.amount,
    };
    console.log('applyDiscountDto', applyDiscountDto);
    const result = await this.discountService.applyDiscount(applyDiscountDto);
    console.log('result', result);
    return {
      originalAmount: result.originalAmount,
      discountAmount: result.discountAmount,
      finalAmount: result.finalAmount,
      discount: {
        id: result.discount.id,
        code: result.discount.code,
        description: result.discount.description || '',
        percentage: result.discount.percentage || 0,
        fixedAmount: result.discount.fixedAmount || 0,
        isActive: result.discount.isActive,
      },
    };
  }
}

