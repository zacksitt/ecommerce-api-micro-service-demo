import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CartService } from './cart.service';
import { AddItemDto } from './dto/add-item.dto';
import { UpdateItemDto } from './dto/update-item.dto';
import { CurrentUser } from './decorators/user.decorator';
import {
  GetCartDocumentation,
  AddItemDocumentation,
  UpdateItemDocumentation,
  RemoveItemDocumentation,
  ClearCartDocumentation,
} from './documentations/cart.swagger';

@ApiTags('cart')
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  @GetCartDocumentation()
  getCart(@CurrentUser() user: { userId: string; email?: string }) {
    if (!user || !user.userId) {
      throw new UnauthorizedException('User information is required');
    }
    return this.cartService.getCart(user.userId);
  }

  @Post('items')
  @AddItemDocumentation()
  addItem(
    @CurrentUser() user: { userId: string; email?: string },
    @Body() addItemDto: AddItemDto,
  ) {
    if (!user || !user.userId) {
      throw new UnauthorizedException('User information is required');
    }
    return this.cartService.addItem(user.userId, addItemDto);
  }

  @Patch('items/:productId')
  @UpdateItemDocumentation()
  updateItem(
    @CurrentUser() user: { userId: string; email?: string },
    @Param('productId') productId: string,
    @Body() updateItemDto: UpdateItemDto,
  ) {
    if (!user || !user.userId) {
      throw new UnauthorizedException('User information is required');
    }
    return this.cartService.updateItem(user.userId, productId, updateItemDto);
  }

  @Delete('items/:productId')
  @RemoveItemDocumentation()
  removeItem(
    @CurrentUser() user: { userId: string; email?: string },
    @Param('productId') productId: string,
  ) {
    if (!user || !user.userId) {
      throw new UnauthorizedException('User information is required');
    }
    return this.cartService.removeItem(user.userId, productId);
  }

  @Delete()
  @ClearCartDocumentation()
  clearCart(@CurrentUser() user: { userId: string; email?: string }) {
    if (!user || !user.userId) {
      throw new UnauthorizedException('User information is required');
    }
    return this.cartService.clearCart(user.userId);
  }
}

