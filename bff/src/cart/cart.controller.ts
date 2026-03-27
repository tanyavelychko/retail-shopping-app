import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Param,
  Body,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { AddItemDto } from './dto/add-item.dto';
import { UpdateItemDto } from './dto/update-item.dto';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Post()
  createCart() {
    return this.cartService.createCart();
  }

  @Get(':id')
  getCart(@Param('id') id: string) {
    return this.cartService.getCartWithTotals(id);
  }

  @Post(':id/items')
  addItem(@Param('id') id: string, @Body() dto: AddItemDto) {
    return this.cartService.addItem(id, dto.productId, dto.quantity);
  }

  @Patch(':id/items/:productId')
  updateItem(
    @Param('id') id: string,
    @Param('productId') productId: string,
    @Body() dto: UpdateItemDto,
  ) {
    return this.cartService.updateItem(id, productId, dto.quantity);
  }

  @Delete(':id/items/:productId')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeItem(@Param('id') id: string, @Param('productId') productId: string) {
    this.cartService.removeItem(id, productId);
  }

  @Post(':id/checkout')
  checkout(@Param('id') id: string) {
    return this.cartService.checkout(id);
  }
}
