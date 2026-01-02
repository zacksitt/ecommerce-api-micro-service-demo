import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Cart, CartDocument } from './schemas/cart.schema';
import { AddItemDto } from './dto/add-item.dto';
import { UpdateItemDto } from './dto/update-item.dto';

@Injectable()
export class CartService {
  constructor(
    @InjectModel(Cart.name) private cartModel: Model<CartDocument>,
  ) {}

  async getOrCreateCart(
    userId: string,
    productId?: string,
    quantity?: number,
    price?: number,
  ): Promise<CartDocument> {
    let cart = await this.cartModel.findOne({ userId }).exec();
    if (!cart) {
      const initialItems = [];
      
      // If productId is provided, add it as the first item
      if (productId && quantity && price !== undefined) {
        initialItems.push({
          productId,
          quantity,
          price,
        });
      }
      
      cart = new this.cartModel({
        userId,
        items: initialItems,
        totalAmount: initialItems.length > 0 ? this.calculateTotal(initialItems) : 0,
      });
      await cart.save();
    }
    return cart;
  }

  async getCart(userId: string): Promise<CartDocument> {
    return this.getOrCreateCart(userId, undefined, undefined, undefined);
  }

  async addItem(userId: string, addItemDto: AddItemDto): Promise<CartDocument> {
    const cart = await this.getOrCreateCart(
      userId,
      addItemDto.productId,
      addItemDto.quantity,
      addItemDto.price,
    );

    const existingItemIndex = cart.items.findIndex(
      (item) => item.productId === addItemDto.productId,
    );

    if (existingItemIndex >= 0) {
      // Update existing item quantity
      cart.items[existingItemIndex].quantity += addItemDto.quantity;
    } else {
      // Add new item
      cart.items.push({
        productId: addItemDto.productId,
        quantity: addItemDto.quantity,
        price: addItemDto.price,
      });
    }

    // Mark the items array as modified so Mongoose detects the change
    cart.markModified('items');
    cart.totalAmount = this.calculateTotal(cart.items);
    
    return await cart.save();
  }

  async updateItem(
    userId: string,
    productId: string,
    updateItemDto: UpdateItemDto,
  ): Promise<CartDocument> {
    const cart = await this.getOrCreateCart(userId);
    const itemIndex = cart.items.findIndex((item) => item.productId === productId);

    if (itemIndex === -1) {
      throw new NotFoundException(
        `Product with ID ${productId} not found in cart`,
      );
    }

    // Update quantity
    cart.items[itemIndex].quantity = updateItemDto.quantity;
    
    // Update price if provided
    if (updateItemDto.price !== undefined) {
      cart.items[itemIndex].price = updateItemDto.price;
    }

    // Mark the items array as modified so Mongoose detects the change
    cart.markModified('items');
    cart.totalAmount = this.calculateTotal(cart.items);
    
    return await cart.save();
  }

  async removeItem(userId: string, productId: string): Promise<CartDocument> {
    const cart = await this.getOrCreateCart(userId);
    cart.items = cart.items.filter((item) => item.productId !== productId);
    
    // Mark the items array as modified so Mongoose detects the change
    cart.markModified('items');
    cart.totalAmount = this.calculateTotal(cart.items);
    
    return await cart.save();
  }

  async clearCart(userId: string): Promise<CartDocument> {
    const cart = await this.getOrCreateCart(userId);
    cart.items = [];
    
    // Mark the items array as modified so Mongoose detects the change
    cart.markModified('items');
    cart.totalAmount = 0;
    
    return await cart.save();
  }

  private calculateTotal(items: any[]): number {
    return items.reduce(
      (total, item) => total + item.price * item.quantity,
      0,
    );
  }
}

