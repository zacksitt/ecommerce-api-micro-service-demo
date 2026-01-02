import { applyDecorators } from '@nestjs/common';
import {
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { CreateCustomerDto } from '../dto/create-customer.dto';
import { UpdateCustomerDto } from '../dto/update-customer.dto';

export const CreateCustomerDocumentation = () =>
  applyDecorators(
    ApiOperation({ summary: 'Create a new customer' }),
    ApiBody({ type: CreateCustomerDto }),
    ApiResponse({ status: 201, description: 'Customer created successfully' }),
    ApiResponse({ status: 400, description: 'Bad request' }),
    ApiResponse({
      status: 409,
      description: 'Customer with email already exists',
    }),
  );

export const GetAllCustomersDocumentation = () =>
  applyDecorators(
    ApiOperation({ summary: 'Get all customers' }),
    ApiResponse({ status: 200, description: 'List of all customers' }),
  );

export const GetCustomerByIdDocumentation = () =>
  applyDecorators(
    ApiOperation({ summary: 'Get customer by ID' }),
    ApiParam({ name: 'id', description: 'Customer ID' }),
    ApiResponse({ status: 200, description: 'Customer found' }),
    ApiResponse({ status: 404, description: 'Customer not found' }),
  );

export const GetCustomerByEmailDocumentation = () =>
  applyDecorators(
    ApiOperation({ summary: 'Get customer by email' }),
    ApiParam({ name: 'email', description: 'Customer email' }),
    ApiResponse({ status: 200, description: 'Customer found' }),
    ApiResponse({ status: 404, description: 'Customer not found' }),
  );

export const UpdateCustomerDocumentation = () =>
  applyDecorators(
    ApiOperation({ summary: 'Update a customer' }),
    ApiParam({ name: 'id', description: 'Customer ID' }),
    ApiBody({ type: UpdateCustomerDto }),
    ApiResponse({ status: 200, description: 'Customer updated successfully' }),
    ApiResponse({ status: 404, description: 'Customer not found' }),
    ApiResponse({ status: 409, description: 'Email conflict' }),
  );

export const DeactivateCustomerDocumentation = () =>
  applyDecorators(
    ApiOperation({ summary: 'Deactivate a customer' }),
    ApiParam({ name: 'id', description: 'Customer ID' }),
    ApiResponse({
      status: 200,
      description: 'Customer deactivated successfully',
    }),
    ApiResponse({ status: 404, description: 'Customer not found' }),
  );

export const ActivateCustomerDocumentation = () =>
  applyDecorators(
    ApiOperation({ summary: 'Activate a customer' }),
    ApiParam({ name: 'id', description: 'Customer ID' }),
    ApiResponse({
      status: 200,
      description: 'Customer activated successfully',
    }),
    ApiResponse({ status: 404, description: 'Customer not found' }),
  );

export const DeleteCustomerDocumentation = () =>
  applyDecorators(
    ApiOperation({ summary: 'Delete a customer' }),
    ApiParam({ name: 'id', description: 'Customer ID' }),
    ApiResponse({ status: 200, description: 'Customer deleted successfully' }),
    ApiResponse({ status: 404, description: 'Customer not found' }),
  );

