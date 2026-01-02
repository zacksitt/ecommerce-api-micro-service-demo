import { applyDecorators } from '@nestjs/common';
import {
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { RegisterDto } from '../dto/register.dto';
import { LoginDto } from '../dto/login.dto';
import { CreateCustomerDto } from '../dto/create-customer.dto';
import { UpdateCustomerDto } from '../dto/update-customer.dto';
import { CreateOrderDto } from '../dto/create-order.dto';
import { UpdateOrderDto } from '../dto/update-order.dto';
import { CreateProductDto } from '../dto/create-product.dto';
import { UpdateProductDto } from '../dto/update-product.dto';
import { ApplyDiscountDto } from '../dto/apply-discount.dto';
import { UpdateCartItemDto } from '../dto/update-cart-item.dto';
import { AddItemAggregatedDto } from '../aggregator/dto/add-item-aggregated.dto';

// Common decorators
const PublicEndpoint = () => applyDecorators();
const ProtectedEndpoint = () => applyDecorators(ApiBearerAuth('JWT-auth'));

// Product Service Documentation
export const GetProductsDocumentation = () =>
  applyDecorators(
    PublicEndpoint(),
    ApiOperation({ summary: 'Get all products (proxy to product service)' }),
    ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number' }),
    ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page' }),
    ApiResponse({ status: 200, description: 'Products retrieved successfully' }),
  );

export const GetProductDocumentation = () =>
  applyDecorators(
    PublicEndpoint(),
    ApiOperation({ summary: 'Get product by ID (proxy to product service)' }),
    ApiParam({ name: 'id', description: 'Product ID', type: String }),
    ApiResponse({ status: 200, description: 'Product found' }),
    ApiResponse({ status: 404, description: 'Product not found' }),
  );

export const CreateProductDocumentation = () =>
  applyDecorators(
    ProtectedEndpoint(),
    ApiOperation({ summary: 'Create product (proxy to product service)' }),
    ApiBody({ type: CreateProductDto }),
    ApiResponse({ status: 201, description: 'Product created successfully' }),
    ApiResponse({ status: 400, description: 'Bad request' }),
    ApiResponse({ status: 401, description: 'Unauthorized' }),
  );

export const UpdateProductDocumentation = () =>
  applyDecorators(
    ProtectedEndpoint(),
    ApiOperation({ summary: 'Update product (proxy to product service)' }),
    ApiParam({ name: 'id', description: 'Product ID', type: String }),
    ApiBody({ type: UpdateProductDto }),
    ApiResponse({ status: 200, description: 'Product updated successfully' }),
    ApiResponse({ status: 404, description: 'Product not found' }),
    ApiResponse({ status: 401, description: 'Unauthorized' }),
  );

export const DeleteProductDocumentation = () =>
  applyDecorators(
    ProtectedEndpoint(),
    ApiOperation({ summary: 'Delete product (proxy to product service)' }),
    ApiParam({ name: 'id', description: 'Product ID', type: String }),
    ApiResponse({ status: 200, description: 'Product deleted successfully' }),
    ApiResponse({ status: 404, description: 'Product not found' }),
    ApiResponse({ status: 401, description: 'Unauthorized' }),
  );

// Cart Service Documentation
export const GetCartDocumentation = () =>
  applyDecorators(
    ProtectedEndpoint(),
    ApiOperation({
      summary: 'Get user cart (proxy to cart service)',
      description: 'Retrieve the authenticated user\'s cart. Requires JWT authentication token in Authorization header as Bearer token.',
    }),
    ApiResponse({ status: 200, description: 'Cart retrieved successfully' }),
    ApiResponse({ status: 401, description: 'Unauthorized - Missing or invalid JWT token' }),
  );

export const AddCartItemDocumentation = () =>
  applyDecorators(
    ProtectedEndpoint(),
    ApiOperation({
      summary: 'Add item to cart (aggregated - uses product and cart services)',
      description: 'Adds an item to cart by first fetching product details from product service, then adding to cart. The price is automatically retrieved from the product service. Requires JWT authentication token in Authorization header as Bearer token.',
    }),
    ApiBody({ type: AddItemAggregatedDto }),
    ApiResponse({
      status: 201,
      description: 'Item added to cart successfully with product details',
      schema: {
        type: 'object',
        properties: {
          cart: { type: 'object', description: 'Updated cart object' },
          product: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              description: { type: 'string' },
              price: { type: 'number' },
              image: { type: 'string' },
            },
          },
          addedItem: {
            type: 'object',
            properties: {
              productId: { type: 'string' },
              productName: { type: 'string' },
              quantity: { type: 'number' },
              price: { type: 'number' },
              subtotal: { type: 'number' },
            },
          },
        },
      },
    }),
    ApiResponse({ status: 401, description: 'Unauthorized - Missing or invalid JWT token' }),
    ApiResponse({ status: 404, description: 'Product not found' }),
  );

export const UpdateCartItemDocumentation = () =>
  applyDecorators(
    ProtectedEndpoint(),
    ApiOperation({
      summary: 'Update cart item (proxy to cart service)',
      description: 'Update the quantity of an item in the authenticated user\'s cart. Requires JWT authentication token in Authorization header as Bearer token.',
    }),
    ApiParam({ name: 'productId', description: 'Product ID', type: String }),
    ApiBody({ type: UpdateCartItemDto }),
    ApiResponse({ status: 200, description: 'Cart item updated successfully' }),
    ApiResponse({ status: 401, description: 'Unauthorized - Missing or invalid JWT token' }),
  );

export const RemoveCartItemDocumentation = () =>
  applyDecorators(
    ProtectedEndpoint(),
    ApiOperation({
      summary: 'Remove cart item (proxy to cart service)',
      description: 'Remove an item from the authenticated user\'s cart. Requires JWT authentication token in Authorization header as Bearer token.',
    }),
    ApiParam({ name: 'productId', description: 'Product ID', type: String }),
    ApiResponse({ status: 200, description: 'Item removed from cart successfully' }),
    ApiResponse({ status: 401, description: 'Unauthorized - Missing or invalid JWT token' }),
  );

export const ClearCartDocumentation = () =>
  applyDecorators(
    ProtectedEndpoint(),
    ApiOperation({
      summary: 'Clear cart (proxy to cart service)',
      description: 'Clear all items from the authenticated user\'s cart. Requires JWT authentication token in Authorization header as Bearer token.',
    }),
    ApiResponse({ status: 200, description: 'Cart cleared successfully' }),
    ApiResponse({ status: 401, description: 'Unauthorized - Missing or invalid JWT token' }),
  );

// Discount Service Documentation
export const GetDiscountsDocumentation = () =>
  applyDecorators(
    PublicEndpoint(),
    ApiOperation({ summary: 'Get all discounts (proxy to discount service)' }),
    ApiResponse({ status: 200, description: 'Discounts retrieved successfully' }),
  );

export const GetDiscountDocumentation = () =>
  applyDecorators(
    PublicEndpoint(),
    ApiOperation({ summary: 'Get discount by ID (proxy to discount service)' }),
    ApiParam({ name: 'id', description: 'Discount ID', type: String }),
    ApiResponse({ status: 200, description: 'Discount found' }),
    ApiResponse({ status: 404, description: 'Discount not found' }),
  );

export const ApplyDiscountDocumentation = () =>
  applyDecorators(
    ProtectedEndpoint(),
    ApiOperation({ summary: 'Apply discount (proxy to discount service)' }),
    ApiBody({ type: ApplyDiscountDto }),
    ApiResponse({ status: 200, description: 'Discount applied successfully' }),
    ApiResponse({ status: 400, description: 'Invalid discount code' }),
    ApiResponse({ status: 401, description: 'Unauthorized' }),
  );

// Order Service Documentation
export const GetUserOrdersDocumentation = () =>
  applyDecorators(
    ProtectedEndpoint(),
    ApiOperation({
      summary: 'Get user orders (proxy to order service)',
      description: 'Retrieve all orders for the authenticated user. Requires JWT authentication token in Authorization header as Bearer token.',
    }),
    ApiResponse({ status: 200, description: 'User orders retrieved successfully' }),
    ApiResponse({ status: 401, description: 'Unauthorized - Missing or invalid JWT token' }),
  );

export const GetOrderDocumentation = () =>
  applyDecorators(
    ProtectedEndpoint(),
    ApiOperation({
      summary: 'Get order by ID (proxy to order service)',
      description: 'Retrieve a specific order for the authenticated user. Requires JWT authentication token in Authorization header as Bearer token.',
    }),
    ApiParam({ name: 'id', description: 'Order ID', type: String }),
    ApiResponse({ status: 200, description: 'Order found' }),
    ApiResponse({ status: 404, description: 'Order not found' }),
    ApiResponse({ status: 401, description: 'Unauthorized - Missing or invalid JWT token' }),
    ApiResponse({ status: 403, description: 'Forbidden - Order does not belong to user' }),
  );

export const CreateOrderDocumentation = () =>
  applyDecorators(
    ProtectedEndpoint(),
    ApiOperation({
      summary: 'Create order (proxy to order service)',
      description: 'Create a new order for the authenticated user. Requires JWT authentication token in Authorization header as Bearer token.',
    }),
    ApiBody({ type: CreateOrderDto }),
    ApiResponse({ status: 201, description: 'Order created successfully' }),
    ApiResponse({ status: 400, description: 'Bad request' }),
    ApiResponse({ status: 401, description: 'Unauthorized - Missing or invalid JWT token' }),
  );

export const UpdateOrderDocumentation = () =>
  applyDecorators(
    ProtectedEndpoint(),
    ApiOperation({
      summary: 'Update order (proxy to order service)',
      description: 'Update an order for the authenticated user. Requires JWT authentication token in Authorization header as Bearer token.',
    }),
    ApiParam({ name: 'id', description: 'Order ID', type: String }),
    ApiBody({ type: UpdateOrderDto }),
    ApiResponse({ status: 200, description: 'Order updated successfully' }),
    ApiResponse({ status: 404, description: 'Order not found' }),
    ApiResponse({ status: 401, description: 'Unauthorized - Missing or invalid JWT token' }),
    ApiResponse({ status: 403, description: 'Forbidden - Order does not belong to user' }),
  );

export const DeleteOrderDocumentation = () =>
  applyDecorators(
    ProtectedEndpoint(),
    ApiOperation({
      summary: 'Delete order (proxy to order service)',
      description: 'Delete an order for the authenticated user. Requires JWT authentication token in Authorization header as Bearer token.',
    }),
    ApiParam({ name: 'id', description: 'Order ID', type: String }),
    ApiResponse({ status: 200, description: 'Order deleted successfully' }),
    ApiResponse({ status: 404, description: 'Order not found' }),
    ApiResponse({ status: 401, description: 'Unauthorized - Missing or invalid JWT token' }),
  );

// Customer Service Documentation
export const GetCustomersDocumentation = () =>
  applyDecorators(
    ProtectedEndpoint(),
    ApiOperation({ summary: 'Get all customers (proxy to customer service)' }),
    ApiResponse({ status: 200, description: 'Customers retrieved successfully' }),
    ApiResponse({ status: 401, description: 'Unauthorized' }),
  );

export const GetCustomerDocumentation = () =>
  applyDecorators(
    ProtectedEndpoint(),
    ApiOperation({ summary: 'Get customer by ID (proxy to customer service)' }),
    ApiParam({ name: 'id', description: 'Customer ID', type: String }),
    ApiResponse({ status: 200, description: 'Customer found' }),
    ApiResponse({ status: 404, description: 'Customer not found' }),
    ApiResponse({ status: 401, description: 'Unauthorized' }),
  );

export const CreateCustomerDocumentation = () =>
  applyDecorators(
    ProtectedEndpoint(),
    ApiOperation({ summary: 'Create customer (proxy to customer service)' }),
    ApiBody({ type: CreateCustomerDto }),
    ApiResponse({ status: 201, description: 'Customer created successfully' }),
    ApiResponse({ status: 400, description: 'Bad request' }),
    ApiResponse({ status: 401, description: 'Unauthorized' }),
    ApiResponse({ status: 409, description: 'Customer with email already exists' }),
  );

export const UpdateCustomerDocumentation = () =>
  applyDecorators(
    ProtectedEndpoint(),
    ApiOperation({ summary: 'Update customer (proxy to customer service)' }),
    ApiParam({ name: 'id', description: 'Customer ID', type: String }),
    ApiBody({ type: UpdateCustomerDto }),
    ApiResponse({ status: 200, description: 'Customer updated successfully' }),
    ApiResponse({ status: 404, description: 'Customer not found' }),
    ApiResponse({ status: 401, description: 'Unauthorized' }),
    ApiResponse({ status: 409, description: 'Email conflict' }),
  );

export const DeleteCustomerDocumentation = () =>
  applyDecorators(
    ProtectedEndpoint(),
    ApiOperation({ summary: 'Delete customer (proxy to customer service)' }),
    ApiParam({ name: 'id', description: 'Customer ID', type: String }),
    ApiResponse({ status: 200, description: 'Customer deleted successfully' }),
    ApiResponse({ status: 404, description: 'Customer not found' }),
    ApiResponse({ status: 401, description: 'Unauthorized' }),
  );

// Auth Service Documentation
export const RegisterDocumentation = () =>
  applyDecorators(
    PublicEndpoint(),
    ApiOperation({ summary: 'Register a new customer (proxy to customer service)' }),
    ApiBody({ type: RegisterDto }),
    ApiResponse({ status: 201, description: 'Customer registered successfully' }),
    ApiResponse({ status: 400, description: 'Bad request' }),
    ApiResponse({ status: 409, description: 'Customer with email already exists' }),
    ApiResponse({ status: 429, description: 'Too many requests' }),
  );

export const LoginDocumentation = () =>
  applyDecorators(
    PublicEndpoint(),
    ApiOperation({ summary: 'Login customer (proxy to customer service)' }),
    ApiBody({ type: LoginDto }),
    ApiResponse({ status: 200, description: 'Login successful' }),
    ApiResponse({ status: 401, description: 'Invalid credentials' }),
    ApiResponse({ status: 429, description: 'Too many requests' }),
  );

export const GetCustomerByEmailDocumentation = () =>
  applyDecorators(
    ProtectedEndpoint(),
    ApiOperation({ summary: 'Get customer by email (proxy to customer service)' }),
    ApiParam({ name: 'email', description: 'Customer email address', type: String }),
    ApiResponse({ status: 200, description: 'Customer found' }),
    ApiResponse({ status: 404, description: 'Customer not found' }),
    ApiResponse({ status: 401, description: 'Unauthorized' }),
  );

export const GetUserOrdersByUserIdDocumentation = () =>
  applyDecorators(
    ProtectedEndpoint(),
    ApiOperation({
      summary: 'Get user orders (proxy to order service)',
      description: 'Retrieve all orders for a specific user. Only returns orders if the userId matches the authenticated user. Requires JWT authentication token in Authorization header as Bearer token.',
    }),
    ApiParam({ name: 'userId', description: 'User ID', type: String }),
    ApiResponse({ status: 200, description: 'User orders retrieved successfully' }),
    ApiResponse({ status: 401, description: 'Unauthorized - Missing or invalid JWT token' }),
    ApiResponse({ status: 403, description: 'Forbidden - Cannot access other user orders' }),
  );

export const UpdateOrderStatusDocumentation = () =>
  applyDecorators(
    ProtectedEndpoint(),
    ApiOperation({
      summary: 'Update order status (proxy to order service)',
      description: 'Update the status of an existing order. Only allows updating orders belonging to the authenticated user. Requires JWT authentication token in Authorization header as Bearer token. Format: Authorization: Bearer <token>',
    }),
    ApiParam({ name: 'id', description: 'Order ID', type: String }),
    ApiBody({
      description: 'Order status update',
      schema: {
        type: 'object',
        properties: {
          status: {
            type: 'string',
            enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
            example: 'confirmed',
          },
        },
        required: ['status'],
      },
    }),
    ApiResponse({ status: 200, description: 'Order status updated successfully' }),
    ApiResponse({ status: 404, description: 'Order not found' }),
    ApiResponse({ status: 401, description: 'Unauthorized - Missing or invalid JWT token' }),
    ApiResponse({ status: 403, description: 'Forbidden - Order does not belong to user' }),
  );

