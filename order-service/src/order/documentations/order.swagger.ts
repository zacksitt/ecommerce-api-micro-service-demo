import { applyDecorators } from '@nestjs/common';
import {
  ApiOperation,
  ApiResponse,
  ApiHeader,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { CreateOrderDto } from '../dto/create-order.dto';
import { UpdateOrderDto } from '../dto/update-order.dto';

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

export const CreateOrderDocumentation = () =>
  applyDecorators(
    ApiOperation({ summary: 'Create a new order' }),
    UserHeaders(),
    ApiBody({ type: CreateOrderDto }),
    ApiResponse({ status: 201, description: 'Order created successfully' }),
    ApiResponse({ status: 400, description: 'Bad request' }),
    ApiResponse({
      status: 401,
      description: 'Unauthorized - Missing user information',
    }),
  );

export const GetUserOrdersDocumentation = () =>
  applyDecorators(
    ApiOperation({ summary: 'Get user orders' }),
    UserHeaders(),
    ApiResponse({ status: 200, description: 'List of user orders' }),
    ApiResponse({
      status: 401,
      description: 'Unauthorized - Missing user information',
    }),
  );

export const GetOrdersByUserIdDocumentation = () =>
  applyDecorators(
    ApiOperation({ summary: 'Get orders by user ID' }),
    UserHeaders(),
    ApiParam({ name: 'userId', description: 'User ID' }),
    ApiResponse({ status: 200, description: 'User orders retrieved' }),
    ApiResponse({
      status: 401,
      description: 'Unauthorized - Missing user information',
    }),
    ApiResponse({
      status: 403,
      description: 'Forbidden - Cannot access other user orders',
    }),
  );

export const GetOrderByIdDocumentation = () =>
  applyDecorators(
    ApiOperation({ summary: 'Get order by ID' }),
    UserHeaders(),
    ApiParam({ name: 'id', description: 'Order ID' }),
    ApiResponse({ status: 200, description: 'Order found' }),
    ApiResponse({ status: 404, description: 'Order not found' }),
    ApiResponse({
      status: 401,
      description: 'Unauthorized - Missing user information',
    }),
    ApiResponse({
      status: 403,
      description: 'Forbidden - Order does not belong to user',
    }),
  );

export const UpdateOrderDocumentation = () =>
  applyDecorators(
    ApiOperation({ summary: 'Update an order' }),
    UserHeaders(),
    ApiParam({ name: 'id', description: 'Order ID' }),
    ApiBody({ type: UpdateOrderDto }),
    ApiResponse({ status: 200, description: 'Order updated successfully' }),
    ApiResponse({ status: 404, description: 'Order not found' }),
    ApiResponse({
      status: 401,
      description: 'Unauthorized - Missing user information',
    }),
    ApiResponse({
      status: 403,
      description: 'Forbidden - Order does not belong to user',
    }),
  );

export const UpdateOrderStatusDocumentation = () =>
  applyDecorators(
    ApiOperation({ summary: 'Update order status' }),
    UserHeaders(),
    ApiParam({ name: 'id', description: 'Order ID' }),
    ApiResponse({ status: 200, description: 'Order status updated' }),
    ApiResponse({ status: 404, description: 'Order not found' }),
    ApiResponse({
      status: 401,
      description: 'Unauthorized - Missing user information',
    }),
    ApiResponse({
      status: 403,
      description: 'Forbidden - Order does not belong to user',
    }),
  );

export const DeleteOrderDocumentation = () =>
  applyDecorators(
    ApiOperation({ summary: 'Delete an order' }),
    ApiParam({ name: 'id', description: 'Order ID' }),
    ApiResponse({ status: 200, description: 'Order deleted successfully' }),
    ApiResponse({ status: 404, description: 'Order not found' }),
  );

