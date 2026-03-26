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
  addItem(
    @Param('id') id: string,
    @Body() body: { productId: string; quantity: number },
  ) {
    return this.cartService.addItem(id, body.productId, body.quantity);
  }

  @Patch(':id/items/:productId')
  updateItem(
    @Param('id') id: string,
    @Param('productId') productId: string,
    @Body() body: { quantity: number },
  ) {
    return this.cartService.updateItem(id, productId, body.quantity);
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
