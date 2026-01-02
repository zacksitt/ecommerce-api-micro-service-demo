import { applyDecorators } from '@nestjs/common';
import {
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { RegisterDto } from '../dto/register.dto';
import { LoginDto } from '../dto/login.dto';

export const RegisterDocumentation = () =>
  applyDecorators(
    ApiOperation({ summary: 'Register a new customer' }),
    ApiBody({ type: RegisterDto }),
    ApiResponse({ status: 201, description: 'Customer registered successfully' }),
    ApiResponse({ status: 400, description: 'Bad request' }),
    ApiResponse({
      status: 409,
      description: 'Customer with email already exists',
    }),
  );

export const LoginDocumentation = () =>
  applyDecorators(
    ApiOperation({ summary: 'Login customer' }),
    ApiBody({ type: LoginDto }),
    ApiResponse({ status: 200, description: 'Login successful' }),
    ApiResponse({ status: 401, description: 'Invalid credentials' }),
  );

export const ValidateCustomerDocumentation = () =>
  applyDecorators(
    ApiOperation({
      summary: 'Validate customer authentication (public endpoint for API Gateway)',
    }),
    ApiParam({ name: 'userId', description: 'Customer ID', type: String }),
    ApiResponse({
      status: 200,
      description: 'Customer is authenticated and active',
    }),
    ApiResponse({
      status: 401,
      description: 'Unauthorized or customer not found/inactive',
    }),
  );

