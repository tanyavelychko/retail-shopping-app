import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  OnModuleInit,
  OnModuleDestroy,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Cart, OrderSummary, CheckoutFailure } from './cart.entity';
import { ProductsService } from '../products/products.service';
import { DiscountsService } from '../discounts/discounts.service';

const INACTIVITY_TIMEOUT_MS = 2 * 60 * 1000; // 2 minutes
const CLEANUP_INTERVAL_MS = 30 * 1000; // check every 30 seconds

@Injectable()
export class CartService implements OnModuleInit, OnModuleDestroy {
  private readonly carts: Map<string, Cart> = new Map();
  private cleanupInterval: ReturnType<typeof setInterval> | null = null;

  constructor(
    private readonly productsService: ProductsService,
    private readonly discountsService: DiscountsService,
  ) {}

  onModuleInit(): void {
    this.cleanupInterval = setInterval(() => {
      this.releaseInactiveCarts();
    }, CLEANUP_INTERVAL_MS);
  }

  onModuleDestroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
  }

  releaseInactiveCarts(): void {
    const now = Date.now();
    for (const [, cart] of this.carts.entries()) {
      if (
        cart.reservationsActive &&
        now - cart.lastActivityAt.getTime() > INACTIVITY_TIMEOUT_MS
      ) {
        this.releaseCartReservations(cart);
        cart.reservationsActive = false;
      }
    }
  }

  private releaseCartReservations(cart: Cart): void {
    for (const item of cart.items) {
      this.productsService.releaseReservation(item.productId, item.quantity);
    }
  }

  createCart(): { cartId: string } {
    const cartId = randomUUID();
    this.carts.set(cartId, {
      id: cartId,
      items: [],
      lastActivityAt: new Date(),
      reservationsActive: false,
    });
    return { cartId };
  }

  getCart(cartId: string): Cart {
    const cart = this.carts.get(cartId);
    if (!cart) {
      throw new NotFoundException(`Cart ${cartId} not found`);
    }
    return cart;
  }

  getCartWithTotals(cartId: string) {
    const cart = this.getCart(cartId);
    const unitPrices: Record<string, number> = {};
    for (const item of cart.items) {
      const product = this.productsService.findOne(item.productId);
      unitPrices[item.productId] = product.price;
    }

    const { lineItemTotals, cartTotal, discountsApplied } =
      this.discountsService.applyDiscounts(cart.items, unitPrices);

    const subtotal = cart.items.reduce(
      (sum, item) => sum + unitPrices[item.productId] * item.quantity,
      0,
    );

    return {
      cartId: cart.id,
      items: cart.items.map((item) => {
        const product = this.productsService.findOne(item.productId);
        return {
          productId: item.productId,
          name: product.name,
          quantity: item.quantity,
          unitPriceInPence: product.price,
          lineTotalInPence:
            lineItemTotals[item.productId] ?? product.price * item.quantity,
          // available + currently reserved by this cart = max the user can set quantity to
          availableStock:
            this.productsService.availableStock(item.productId) + item.quantity,
        };
      }),
      subtotalInPence: subtotal,
      discountsApplied,
      totalInPence: cartTotal,
    };
  }

  addItem(cartId: string, productId: string, quantity: number): Cart {
    if (quantity < 1) {
      throw new BadRequestException('Quantity must be at least 1');
    }

    const cart = this.getCart(cartId);
    // Validate product exists
    this.productsService.findOne(productId);

    const available = this.productsService.availableStock(productId);
    const existingItem = cart.items.find((i) => i.productId === productId);

    if (existingItem) {
      if (available < quantity) {
        throw new BadRequestException(
          `Insufficient stock for product ${productId}. Available: ${available}, requested additional: ${quantity}`,
        );
      }
      this.productsService.reserveStock(productId, quantity);
      existingItem.quantity += quantity;
    } else {
      if (available < quantity) {
        throw new BadRequestException(
          `Insufficient stock for product ${productId}. Available: ${available}, requested additional: ${quantity}`,
        );
      }
      this.productsService.reserveStock(productId, quantity);
      cart.items.push({ productId, quantity });
    }

    cart.lastActivityAt = new Date();
    cart.reservationsActive = true;
    return cart;
  }

  updateItem(cartId: string, productId: string, quantity: number): Cart {
    if (quantity < 1) {
      throw new BadRequestException('Quantity must be at least 1');
    }

    const cart = this.getCart(cartId);
    this.productsService.findOne(productId);

    const existingItem = cart.items.find((i) => i.productId === productId);
    if (!existingItem) {
      throw new NotFoundException(`Item ${productId} not in cart`);
    }

    const available = this.productsService.availableStock(productId);
    const additionalNeeded = quantity - existingItem.quantity;

    if (additionalNeeded > 0 && available < additionalNeeded) {
      throw new BadRequestException(
        `Insufficient stock for product ${productId}. Available: ${available}, requested additional: ${additionalNeeded}`,
      );
    }

    if (additionalNeeded > 0) {
      this.productsService.reserveStock(productId, additionalNeeded);
    } else if (additionalNeeded < 0) {
      this.productsService.releaseReservation(
        productId,
        Math.abs(additionalNeeded),
      );
    }

    existingItem.quantity = quantity;
    cart.lastActivityAt = new Date();
    return cart;
  }

  removeItem(cartId: string, productId: string): Cart {
    const cart = this.getCart(cartId);
    const index = cart.items.findIndex((i) => i.productId === productId);
    if (index === -1) {
      throw new NotFoundException(`Item ${productId} not in cart`);
    }

    const item = cart.items[index];
    this.productsService.releaseReservation(productId, item.quantity);
    cart.items.splice(index, 1);
    cart.lastActivityAt = new Date();
    return cart;
  }

  checkout(cartId: string): OrderSummary {
    const cart = this.getCart(cartId);

    if (cart.items.length === 0) {
      throw new BadRequestException('Cart is empty');
    }

    // Check stock availability for all items
    const insufficientItems: CheckoutFailure['insufficientItems'] = [];
    for (const item of cart.items) {
      const product = this.productsService.findOne(item.productId);
      // Available = stock - reservedStock (including this cart's reservation)
      // We need at least item.quantity total (which is already reserved for this cart)
      // So net available after releasing our own reservation = stock - (reservedStock - item.quantity)
      const availableAfterRelease =
        product.stock - (product.reservedStock - item.quantity);
      if (availableAfterRelease < item.quantity) {
        insufficientItems.push({
          productId: item.productId,
          name: product.name,
          requested: item.quantity,
          available: availableAfterRelease,
        });
      }
    }

    if (insufficientItems.length > 0) {
      // Release reservations on failed checkout
      this.releaseCartReservations(cart);
      this.carts.delete(cartId);
      throw new ConflictException({
        reason: 'Insufficient stock for one or more items',
        insufficientItems,
      });
    }

    // Apply discounts
    const unitPrices: Record<string, number> = {};
    for (const item of cart.items) {
      const product = this.productsService.findOne(item.productId);
      unitPrices[item.productId] = product.price;
    }

    const { lineItemTotals, cartTotal, discountsApplied } =
      this.discountsService.applyDiscounts(cart.items, unitPrices);

    // Commit stock
    for (const item of cart.items) {
      this.productsService.commitStock(item.productId, item.quantity);
    }

    // Remove cart
    this.carts.delete(cartId);

    const subtotal = cart.items.reduce(
      (sum, item) => sum + unitPrices[item.productId] * item.quantity,
      0,
    );

    const orderSummary: OrderSummary = {
      orderId: randomUUID(),
      items: cart.items.map((item) => {
        const product = this.productsService.findOne(item.productId);
        return {
          productId: item.productId,
          name: product.name,
          quantity: item.quantity,
          unitPriceInPence: product.price,
          lineTotalInPence:
            lineItemTotals[item.productId] ?? product.price * item.quantity,
        };
      }),
      subtotalInPence: subtotal,
      discountsApplied,
      totalInPence: cartTotal,
      placedAt: new Date().toISOString(),
    };

    return orderSummary;
  }
}
