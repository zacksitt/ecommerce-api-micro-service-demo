import { applyDecorators } from '@nestjs/common';
import {
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { CreateProductDto } from '../dto/create-product.dto';
import { UpdateProductDto } from '../dto/update-product.dto';

export const CreateProductDocumentation = () =>
  applyDecorators(
    ApiOperation({ summary: 'Create a new product' }),
    ApiBody({ type: CreateProductDto }),
    ApiResponse({ status: 201, description: 'Product created successfully' }),
    ApiResponse({ status: 400, description: 'Bad request' }),
  );

export const GetAllProductsDocumentation = () =>
  applyDecorators(
    ApiOperation({ summary: 'Get all products' }),
    ApiResponse({ status: 200, description: 'List of all products' }),
  );

export const GetProductByIdDocumentation = () =>
  applyDecorators(
    ApiOperation({ summary: 'Get a product by ID' }),
    ApiParam({ name: 'id', description: 'Product ID' }),
    ApiResponse({ status: 200, description: 'Product found' }),
    ApiResponse({ status: 404, description: 'Product not found' }),
  );

export const UpdateProductDocumentation = () =>
  applyDecorators(
    ApiOperation({ summary: 'Update a product' }),
    ApiParam({ name: 'id', description: 'Product ID' }),
    ApiBody({ type: UpdateProductDto }),
    ApiResponse({ status: 200, description: 'Product updated successfully' }),
    ApiResponse({ status: 404, description: 'Product not found' }),
  );

export const DeleteProductDocumentation = () =>
  applyDecorators(
    ApiOperation({ summary: 'Delete a product' }),
    ApiParam({ name: 'id', description: 'Product ID' }),
    ApiResponse({ status: 200, description: 'Product deleted successfully' }),
    ApiResponse({ status: 404, description: 'Product not found' }),
  );

