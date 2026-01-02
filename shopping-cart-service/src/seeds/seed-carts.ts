import { connect, disconnect, model } from 'mongoose';
import { CartSchema } from '../cart/schemas/cart.schema';
import * as dotenv from 'dotenv';

dotenv.config();

async function seed() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/cart-db';
  
  try {
    await connect(mongoUri);
    console.log('Connected to MongoDB');

    const CartModel = model('Cart', CartSchema);

    // Create sample carts for testing
    const carts = [
      {
        userId: 'user-123',
        items: [
          {
            productId: 'product-1',
            quantity: 2,
            price: 29.99,
          },
          {
            productId: 'product-2',
            quantity: 1,
            price: 149.99,
          },
        ],
        totalAmount: 209.97,
      },
      {
        userId: 'user-456',
        items: [
          {
            productId: 'product-3',
            quantity: 3,
            price: 49.99,
          },
        ],
        totalAmount: 149.97,
      },
    ];

    for (const cartData of carts) {
      const existing = await CartModel.findOne({ userId: cartData.userId });
      
      if (!existing) {
        await CartModel.create(cartData);
        console.log(`Created cart for user: ${cartData.userId}`);
      } else {
        console.log(`Cart for user ${cartData.userId} already exists`);
      }
    }

    console.log('Seeding completed!');
  } catch (error) {
    console.error('Error seeding:', error);
    process.exit(1);
  } finally {
    await disconnect();
  }
}

seed();

