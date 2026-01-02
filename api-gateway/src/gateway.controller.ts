import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  Req,
  HttpCode,
  HttpStatus,
  HttpException,
} from '@nestjs/common';
import { Request } from 'express';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Public } from './auth/public.decorator';
import { GatewayService } from './gateway.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { CurrentUser } from './auth/user.decorator';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ApplyDiscountDto } from './dto/apply-discount.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
import { AggregatorService } from './aggregator/aggregator.service';
import { AddItemAggregatedDto } from './aggregator/dto/add-item-aggregated.dto';
import {
  GetProductsDocumentation,
  GetProductDocumentation,
  CreateProductDocumentation,
  UpdateProductDocumentation,
  DeleteProductDocumentation,
  GetCartDocumentation,
  AddCartItemDocumentation,
  UpdateCartItemDocumentation,
  RemoveCartItemDocumentation,
  ClearCartDocumentation,
  GetDiscountsDocumentation,
  GetDiscountDocumentation,
  ApplyDiscountDocumentation,
  GetUserOrdersDocumentation,
  GetOrderDocumentation,
  GetUserOrdersByUserIdDocumentation,
  CreateOrderDocumentation,
  UpdateOrderDocumentation,
  UpdateOrderStatusDocumentation,
  DeleteOrderDocumentation,
  GetCustomersDocumentation,
  GetCustomerDocumentation,
  GetCustomerByEmailDocumentation,
  CreateCustomerDocumentation,
  UpdateCustomerDocumentation,
  DeleteCustomerDocumentation,
  RegisterDocumentation,
  LoginDocumentation,
} from './documentations/gateway.swagger';

@ApiTags('gateway')
@Controller()
export class GatewayController {
  constructor(
    private readonly gatewayService: GatewayService,
    private readonly aggregatorService: AggregatorService,
  ) {}

  // Product Service Routes
  @Get('products')
  @Public()
  @Throttle({ default: { limit: 200, ttl: 60000 } })
  @GetProductsDocumentation()
  getProducts(@Query() query: any, @Req() req: Request) {
    return this.gatewayService.proxyRequest(
      'product',
      '/products',
      'GET',
      null,
      query,
      req.headers,
    );
  }

  @Get('products/:id')
  @Public()
  @GetProductDocumentation()
  getProduct(@Param('id') id: string, @Req() req: Request) {
    return this.gatewayService.proxyRequest(
      'product',
      `/products/${id}`,
      'GET',
      null,
      null,
      req.headers,
    );
  }

  @Post('products')
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @CreateProductDocumentation()
  createProduct(@Body() body: CreateProductDto, @Req() req: Request) {
    return this.gatewayService.proxyRequest(
      'product',
      '/products',
      'POST',
      body,
      null,
      req.headers,
    );
  }

  @Patch('products/:id')
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @UpdateProductDocumentation()
  updateProduct(@Param('id') id: string, @Body() body: UpdateProductDto, @Req() req: Request) {
    return this.gatewayService.proxyRequest(
      'product',
      `/products/${id}`,
      'PATCH',
      body,
      null,
      req.headers,
    );
  }

  @Delete('products/:id')
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @DeleteProductDocumentation()
  deleteProduct(@Param('id') id: string, @Req() req: Request) {
    return this.gatewayService.proxyRequest(
      'product',
      `/products/${id}`,
      'DELETE',
      null,
      null,
      req.headers,
    );
  }

  // Shopping Cart Service Routes
  @Get('cart')
  @Throttle({ default: { limit: 100, ttl: 60000 } })
  @GetCartDocumentation()
  getCart(@Req() req: Request, @CurrentUser() user: { userId: string; email: string }) {
    if (!user || !user.userId) {
      throw new HttpException('User information is required', HttpStatus.UNAUTHORIZED);
    }
    return this.gatewayService.proxyRequest(
      'cart',
      '/cart',
      'GET',
      null,
      null,
      req.headers,
      user,
    );
  }

  @Post('cart/items')
  @Throttle({ default: { limit: 50, ttl: 60000 } })
  @AddCartItemDocumentation()
  async addCartItem(
    @Body() body: AddItemAggregatedDto, 
    @Req() req: Request,
    @CurrentUser() user: { userId: string; email: string },
  ) {
    if (!user || !user.userId) {
      throw new HttpException('User information is required', HttpStatus.UNAUTHORIZED);
    }
    
    return this.aggregatorService.addItemToCart(
      user.userId,
      body.productId,
      body.quantity,
      req.headers,
    );
  }

  @Patch('cart/items/:productId')
  @Throttle({ default: { limit: 50, ttl: 60000 } })
  @UpdateCartItemDocumentation()
  updateCartItem(
    @Param('productId') productId: string,
    @Body() body: UpdateCartItemDto,
    @Req() req: Request,
    @CurrentUser() user: { userId: string; email: string },
  ) {
    if (!user || !user.userId) {
      throw new HttpException('User information is required', HttpStatus.UNAUTHORIZED);
    }
    return this.gatewayService.proxyRequest(
      'cart',
      `/cart/items/${productId}`,
      'PATCH',
      body,
      null,
      req.headers,
      user,
    );
  }

  @Delete('cart/items/:productId')
  @Throttle({ default: { limit: 50, ttl: 60000 } })
  @RemoveCartItemDocumentation()
  removeCartItem(
    @Param('productId') productId: string,
    @Req() req: Request,
    @CurrentUser() user: { userId: string; email: string },
  ) {
    if (!user || !user.userId) {
      throw new HttpException('User information is required', HttpStatus.UNAUTHORIZED);
    }
    return this.gatewayService.proxyRequest(
      'cart',
      `/cart/items/${productId}`,
      'DELETE',
      null,
      null,
      req.headers,
      user,
    );
  }

  @Delete('cart')
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @ClearCartDocumentation()
  clearCart(@Req() req: Request, @CurrentUser() user: { userId: string; email: string }) {
    if (!user || !user.userId) {
      throw new HttpException('User information is required', HttpStatus.UNAUTHORIZED);
    }
    return this.gatewayService.proxyRequest(
      'cart',
      '/cart',
      'DELETE',
      null,
      null,
      req.headers,
      user,
    );
  }

  // Discount Service Routes
  @Get('discounts')
  @Public()
  @Throttle({ default: { limit: 200, ttl: 60000 } })
  @GetDiscountsDocumentation()
  getDiscounts(@Req() req: Request) {
    return this.gatewayService.proxyRequest(
      'discount',
      '/discounts',
      'GET',
      null,
      null,
      req.headers,
    );
  }

  @Get('discounts/:id')
  @Public()
  @Throttle({ default: { limit: 200, ttl: 60000 } })
  @GetDiscountDocumentation()
  getDiscount(@Param('id') id: string, @Req() req: Request) {
    return this.gatewayService.proxyRequest(
      'discount',
      `/discounts/${id}`,
      'GET',
      null,
      null,
      req.headers,
    );
  }

  @Post('discounts/apply')
  @Throttle({ default: { limit: 50, ttl: 60000 } })
  @ApplyDiscountDocumentation()
  applyDiscount(@Body() body: ApplyDiscountDto, @Req() req: Request) {
    return this.gatewayService.proxyRequest(
      'discount',
      '/discounts/apply',
      'POST',
      body,
      null,
      req.headers,
    );
  }

  // Order Service Routes
  @Get('orders')
  @Throttle({ default: { limit: 100, ttl: 60000 } })
  @GetUserOrdersDocumentation()
  getOrders(@Req() req: Request, @CurrentUser() user: any) {
    return this.gatewayService.proxyRequest(
      'order',
      '/orders',
      'GET',
      null,
      null,
      req.headers,
      user,
    );
  }

  @Get('orders/:id')
  @Throttle({ default: { limit: 100, ttl: 60000 } })
  @GetOrderDocumentation()
  getOrder(@Param('id') id: string, @Req() req: Request, @CurrentUser() user: any) {
    return this.gatewayService.proxyRequest(
      'order',
      `/orders/${id}`,
      'GET',
      null,
      null,
      req.headers,
      user,
    );
  }

  @Get('orders/user/:userId')
  @Throttle({ default: { limit: 100, ttl: 60000 } })
  @GetUserOrdersByUserIdDocumentation()
  getUserOrders(@Param('userId') userId: string, @Req() req: Request, @CurrentUser() user: any) {
    return this.gatewayService.proxyRequest(
      'order',
      `/orders/user/${userId}`,
      'GET',
      null,
      null,
      req.headers,
      user,
    );
  }

  @Post('orders')
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @CreateOrderDocumentation()
  createOrder(@Body() body: CreateOrderDto, @Req() req: Request, @CurrentUser() user: any) {
    // Override userId with authenticated user's ID for security
    const orderData = { ...body, userId: user.userId };
    return this.gatewayService.proxyRequest(
      'order',
      '/orders',
      'POST',
      orderData,
      null,
      req.headers,
      user,
    );
  }

  @Patch('orders/:id')
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @UpdateOrderDocumentation()
  updateOrder(@Param('id') id: string, @Body() body: UpdateOrderDto, @Req() req: Request, @CurrentUser() user: any) {
    return this.gatewayService.proxyRequest(
      'order',
      `/orders/${id}`,
      'PATCH',
      body,
      null,
      req.headers,
      user,
    );
  }

  @Patch('orders/:id/status')
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @UpdateOrderStatusDocumentation()
  updateOrderStatus(@Param('id') id: string, @Body() body: { status: string }, @Req() req: Request, @CurrentUser() user: any) {
    return this.gatewayService.proxyRequest(
      'order',
      `/orders/${id}/status`,
      'PATCH',
      body,
      null,
      req.headers,
      user,
    );
  }

  // Customer Service Routes
  @Get('customers')
  @Throttle({ default: { limit: 100, ttl: 60000 } })
  @GetCustomersDocumentation()
  getCustomers(@Req() req: Request) {
    return this.gatewayService.proxyRequest(
      'customer',
      '/customers',
      'GET',
      null,
      null,
      req.headers,
    );
  }

  @Get('customers/:id')
  @Throttle({ default: { limit: 100, ttl: 60000 } })
  @GetCustomerDocumentation()
  getCustomer(@Param('id') id: string, @Req() req: Request) {
    return this.gatewayService.proxyRequest(
      'customer',
      `/customers/${id}`,
      'GET',
      null,
      null,
      req.headers,
    );
  }

  @Get('customers/email/:email')
  @Throttle({ default: { limit: 100, ttl: 60000 } })
  @GetCustomerByEmailDocumentation()
  getCustomerByEmail(@Param('email') email: string, @Req() req: Request) {
    return this.gatewayService.proxyRequest(
      'customer',
      `/customers/email/${email}`,
      'GET',
      null,
      null,
      req.headers,
    );
  }

  @Post('customers')
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @CreateCustomerDocumentation()
  createCustomer(@Body() body: CreateCustomerDto, @Req() req: Request) {
    return this.gatewayService.proxyRequest(
      'customer',
      '/customers',
      'POST',
      body,
      null,
      req.headers,
    );
  }

  @Patch('customers/:id')
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @UpdateCustomerDocumentation()
  updateCustomer(@Param('id') id: string, @Body() body: UpdateCustomerDto, @Req() req: Request) {
    return this.gatewayService.proxyRequest(
      'customer',
      `/customers/${id}`,
      'PATCH',
      body,
      null,
      req.headers,
    );
  }

  @Delete('customers/:id')
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @DeleteCustomerDocumentation()
  deleteCustomer(@Param('id') id: string, @Req() req: Request) {
    return this.gatewayService.proxyRequest(
      'customer',
      `/customers/${id}`,
      'DELETE',
      null,
      null,
      req.headers,
    );
  }

  // Authentication Routes
  @Post('auth/register')
  @Public()
  @HttpCode(HttpStatus.CREATED)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @RegisterDocumentation()
  register(@Body() body: RegisterDto, @Req() req: Request) {
    return this.gatewayService.proxyRequest(
      'customer',
      '/auth/register',
      'POST',
      body,
      null,
      req.headers,
    );
  }

  @Post('auth/login')
  @Public()
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @LoginDocumentation()
  login(@Body() body: LoginDto, @Req() req: Request) {
    return this.gatewayService.proxyRequest(
      'customer',
      '/auth/login',
      'POST',
      body,
      null,
      req.headers,
    );
  }
}

