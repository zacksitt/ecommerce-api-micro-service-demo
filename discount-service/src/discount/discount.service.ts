import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Discount } from './entities/discount.entity';
import { CreateDiscountDto } from './dto/create-discount.dto';
import { UpdateDiscountDto } from './dto/update-discount.dto';
import { ApplyDiscountDto } from './dto/apply-discount.dto';

@Injectable()
export class DiscountService {
  constructor(
    @InjectRepository(Discount)
    private discountRepository: Repository<Discount>,
  ) {}

  async create(createDiscountDto: CreateDiscountDto): Promise<Discount> {
    const discount = this.discountRepository.create(createDiscountDto);
    return this.discountRepository.save(discount);
  }

  async findAll(): Promise<Discount[]> {
    return this.discountRepository.find({
      where: { isActive: true },
    });
  }

  async findOne(id: string): Promise<Discount> {
    const discount = await this.discountRepository.findOne({ where: { id } });
    if (!discount) {
      throw new NotFoundException(`Discount with ID ${id} not found`);
    }
    return discount;
  }

  async findByCode(code: string): Promise<Discount> {
    const discount = await this.discountRepository.findOne({
      where: { code },
    });
    if (!discount) {
      throw new NotFoundException(`Discount with code ${code} not found`);
    }
    return discount;
  }

  async update(id: string, updateDiscountDto: UpdateDiscountDto): Promise<Discount> {
    const discount = await this.findOne(id);
    Object.assign(discount, updateDiscountDto);
    return this.discountRepository.save(discount);
  }

  async remove(id: string): Promise<void> {
    const result = await this.discountRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Discount with ID ${id} not found`);
    }
  }

  async applyDiscount(applyDiscountDto: ApplyDiscountDto): Promise<{
    originalAmount: number;
    discountAmount: number;
    finalAmount: number;
    discount: Discount;
  }> {
    const discount = await this.findByCode(applyDiscountDto.code);

    // Validate discount
    if (!discount.isActive) {
      throw new BadRequestException('Discount code is not active');
    }

    const now = new Date();
    if (discount.validFrom && now < discount.validFrom) {
      throw new BadRequestException('Discount code is not yet valid');
    }

    if (discount.validUntil && now > discount.validUntil) {
      throw new BadRequestException('Discount code has expired');
    }

    if (discount.usageLimit > 0 && discount.usedCount >= discount.usageLimit) {
      throw new BadRequestException('Discount code has reached usage limit');
    }

    if (
      discount.minimumPurchaseAmount &&
      applyDiscountDto.amount < discount.minimumPurchaseAmount
    ) {
      throw new BadRequestException(
        `Minimum purchase amount of ${discount.minimumPurchaseAmount} required`,
      );
    }

    // Calculate discount
    let discountAmount = 0;
    if (discount.percentage) {
      discountAmount = (applyDiscountDto.amount * discount.percentage) / 100;
    } else if (discount.fixedAmount) {
      discountAmount = discount.fixedAmount;
    }

    const finalAmount = Math.max(0, applyDiscountDto.amount - discountAmount);

    // Increment usage count
    discount.usedCount += 1;
    await this.discountRepository.save(discount);

    return {
      originalAmount: applyDiscountDto.amount,
      discountAmount,
      finalAmount,
      discount,
    };
  }
}

