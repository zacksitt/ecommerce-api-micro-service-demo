import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Product, ProductDocument } from './schemas/product.schema';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
  ) {}

  async create(createProductDto: CreateProductDto): Promise<Product> {
    const createdProduct = new this.productModel(createProductDto);
    return createdProduct.save();
  }

  async findAll(): Promise<Product[]> {
    return this.productModel.find({ isActive: true }).exec();
  }

  async findOne(id: string): Promise<Product> {
    // Try to find by productId first, then by _id
    let product = await this.productModel.findOne({ productId: id }).exec();
    
    if (!product) {
      if (Types.ObjectId.isValid(id)) {
        product = await this.productModel.findById(id).exec();
      } else {
        // Try _id as string
        product = await this.productModel.findOne({ _id: id }).exec();
      }
    }
    
    return product;
  }

  async update(id: string, updateProductDto: UpdateProductDto): Promise<Product> {
    return this.productModel
      .findByIdAndUpdate(id, updateProductDto, { new: true })
      .exec();
  }

  async remove(id: string): Promise<Product> {
    return this.productModel.findByIdAndDelete(id).exec();
  }

  async updateStock(id: string, quantity: number): Promise<Product> {
    // Try to find product by productId field first (for string IDs like "product-123")
    // Then fall back to _id if productId doesn't exist
    let updatedProduct = await this.productModel
      .findOneAndUpdate(
        { productId: id },
        { $inc: { stock: -quantity } },
        { new: true },
      )
      .exec();

    // If not found by productId, try by _id (ObjectId or string)
    if (!updatedProduct) {
      if (Types.ObjectId.isValid(id)) {
        updatedProduct = await this.productModel
          .findOneAndUpdate(
            { _id: new Types.ObjectId(id) },
            { $inc: { stock: -quantity } },
            { new: true },
          )
          .exec();
      } else {
        // Try _id as string (in case MongoDB was configured differently)
        updatedProduct = await this.productModel
          .findOneAndUpdate(
            { _id: id },
            { $inc: { stock: -quantity } },
            { new: true },
          )
          .exec();
      }
    }

    return updatedProduct;
  }
}

