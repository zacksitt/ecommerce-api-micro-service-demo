import { connect, disconnect, model } from 'mongoose';
import { ProductSchema } from '../product/schemas/product.schema';
import * as dotenv from 'dotenv';

dotenv.config();

async function seed() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/product-db';
  
  try {
    await connect(mongoUri);
    console.log('Connected to MongoDB');

    const ProductModel = model('Product', ProductSchema);

    const products = [
      {
        name: 'Laptop Pro 15',
        description: 'High-performance laptop with 16GB RAM and 512GB SSD',
        price: 1299.99,
        stock: 50,
        category: 'Electronics',
        imageUrl: 'https://example.com/laptop.jpg',
        isActive: true,
      },
      {
        name: 'Wireless Mouse',
        description: 'Ergonomic wireless mouse with long battery life',
        price: 29.99,
        stock: 200,
        category: 'Accessories',
        imageUrl: 'https://example.com/mouse.jpg',
        isActive: true,
      },
      {
        name: 'Mechanical Keyboard',
        description: 'RGB mechanical keyboard with Cherry MX switches',
        price: 149.99,
        stock: 75,
        category: 'Accessories',
        imageUrl: 'https://example.com/keyboard.jpg',
        isActive: true,
      },
      {
        name: 'USB-C Hub',
        description: '7-in-1 USB-C hub with HDMI, USB 3.0, and SD card reader',
        price: 49.99,
        stock: 150,
        category: 'Accessories',
        imageUrl: 'https://example.com/hub.jpg',
        isActive: true,
      },
      {
        name: 'Monitor 27" 4K',
        description: '27-inch 4K UHD monitor with HDR support',
        price: 399.99,
        stock: 30,
        category: 'Electronics',
        imageUrl: 'https://example.com/monitor.jpg',
        isActive: true,
      },
    ];

    for (const productData of products) {
      const existing = await ProductModel.findOne({ name: productData.name });
      
      if (!existing) {
        await ProductModel.create(productData);
        console.log(`Created product: ${productData.name}`);
      } else {
        console.log(`Product ${productData.name} already exists`);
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

