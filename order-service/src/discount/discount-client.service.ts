import { Injectable, Inject, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom, Observable } from 'rxjs';

interface DiscountService {
  applyDiscount(data: { code: string; amount: number }): Observable<{
    originalAmount: number;
    discountAmount: number;
    finalAmount: number;
    discount: {
      id: string;
      code: string;
      description: string;
      percentage: number;
      fixedAmount: number;
      isActive: boolean;
    };
  }>;
}

@Injectable()
export class DiscountClientService implements OnModuleInit {
  private discountService: DiscountService;

  constructor(
    @Inject('DISCOUNT_PACKAGE') private client: ClientGrpc,
  ) {}

  onModuleInit() {
    this.discountService = this.client.getService<DiscountService>('DiscountService');
  }

  async applyDiscount(code: string, amount: number): Promise<{
    originalAmount: number;
    discountAmount: number;
    finalAmount: number;
  }> {
    try {
      const result = await firstValueFrom(
        this.discountService.applyDiscount({ code, amount })
      );
      console.log('result', result);
      return {
        originalAmount: result.originalAmount,
        discountAmount: result.discountAmount,
        finalAmount: result.finalAmount,
      };
    } catch (error) {
      // If discount service is unavailable or discount code is invalid, return 0 discount
      console.error('Error calling discount service:', error);
      return {
        originalAmount: amount,
        discountAmount: 0,
        finalAmount: amount,
      };
    }
  }
}

