import { applyDecorators } from '@nestjs/common';
import {
  ApiOperation,
  ApiResponse,
  ApiHeader,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { AddItemDto } from '../dto/add-item.dto';
import { UpdateItemDto } from '../dto/update-item.dto';

const UserHeaders = () =>
  applyDecorators(
    ApiHeader({
      name: 'X-User-Id',
      description: 'User ID from API Gateway',
      required: true,
    }),
    ApiHeader({
      name: 'X-User-Email',
      description: 'User email from API Gateway',
      required: false,
    }),
  );

export const GetCartDocumentation = () =>
  applyDecorators(
    ApiOperation({ summary: 'Get user cart' }),
    UserHeaders(),
    ApiResponse({ status: 200, description: 'Cart retrieved successfully' }),
    ApiResponse({
      status: 401,
      description: 'Unauthorized - Missing user information',
    }),
  );

export const AddItemDocumentation = () =>
  applyDecorators(
    ApiOperation({ summary: 'Add item to cart' }),
    UserHeaders(),
    ApiBody({ type: AddItemDto }),
    ApiResponse({ status: 201, description: 'Item added to cart' }),
    ApiResponse({
      status: 401,
      description: 'Unauthorized - Missing user information',
    }),
  );

export const UpdateItemDocumentation = () =>
  applyDecorators(
    ApiOperation({ summary: 'Update cart item quantity' }),
    UserHeaders(),
    ApiParam({ name: 'productId', description: 'Product ID' }),
    ApiBody({ type: UpdateItemDto }),
    ApiResponse({
      status: 200,
      description: 'Cart item updated successfully',
    }),
    ApiResponse({
      status: 401,
      description: 'Unauthorized - Missing user information',
    }),
    ApiResponse({
      status: 404,
      description: 'Product not found in cart',
    }),
  );

export const RemoveItemDocumentation = () =>
  applyDecorators(
    ApiOperation({ summary: 'Remove item from cart' }),
    UserHeaders(),
    ApiParam({ name: 'productId', description: 'Product ID' }),
    ApiResponse({ status: 200, description: 'Item removed from cart' }),
    ApiResponse({
      status: 401,
      description: 'Unauthorized - Missing user information',
    }),
  );

export const ClearCartDocumentation = () =>
  applyDecorators(
    ApiOperation({ summary: 'Clear user cart' }),
    UserHeaders(),
    ApiResponse({ status: 200, description: 'Cart cleared' }),
    ApiResponse({
      status: 401,
      description: 'Unauthorized - Missing user information',
    }),
  );

