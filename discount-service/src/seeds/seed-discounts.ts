import { AppDataSource } from '../data-source';
import { Discount } from '../discount/entities/discount.entity';

async function seed() {
  await AppDataSource.initialize();

  const discountRepository = AppDataSource.getRepository(Discount);

  const discounts = [
    {
      code: 'WELCOME10',
      description: 'Welcome discount - 10% off',
      percentage: 10,
      isActive: true,
      usageLimit: 1000,
      minimumPurchaseAmount: 50,
    },
    {
      code: 'SAVE20',
      description: 'Save 20% on orders over $100',
      percentage: 20,
      isActive: true,
      usageLimit: 500,
      minimumPurchaseAmount: 100,
    },
    {
      code: 'FLAT50',
      description: 'Flat $50 off',
      fixedAmount: 50,
      isActive: true,
      usageLimit: 200,
      minimumPurchaseAmount: 200,
    },
  ];

  for (const discountData of discounts) {
    const existing = await discountRepository.findOne({
      where: { code: discountData.code },
    });

    if (!existing) {
      const discount = discountRepository.create(discountData);
      await discountRepository.save(discount);
      console.log(`Created discount: ${discountData.code}`);
    } else {
      console.log(`Discount ${discountData.code} already exists`);
    }
  }

  await AppDataSource.destroy();
  console.log('Seeding completed!');
}

seed().catch((error) => {
  console.error('Error seeding:', error);
  process.exit(1);
});

