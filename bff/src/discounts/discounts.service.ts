import { Injectable, NotFoundException } from '@nestjs/common';
import { Discount, AppliedDiscount } from './discount.entity';
import { CartItem } from '../cart/cart.entity';

export interface DiscountResult {
  lineItemTotals: Record<string, number>; // productId -> adjusted line total in pence
  cartTotal: number; // final cart total in pence
  discountsApplied: AppliedDiscount[];
}

@Injectable()
export class DiscountsService {
  private readonly discounts: Map<string, Discount> = new Map();

  constructor() {
    this.seed();
  }

  private seed(): void {
    const seedData: Discount[] = [
      {
        id: 'disc-1',
        name: '20% Off Wireless Earbuds',
        description: 'Save 20% on Wireless Earbuds.',
        type: 'PERCENTAGE_OFF_PRODUCT',
        active: true,
        productId: 'prod-3',
        percentageOff: 20,
      },
      {
        id: 'disc-2',
        name: 'Buy 2 USB-C Cables, Get 1 Free',
        description: 'Buy 2 USB-C Charging Cables and get a 3rd one free.',
        type: 'BUY_N_GET_ONE_FREE',
        active: true,
        productId: 'prod-2',
        buyQuantity: 2,
      },
      {
        id: 'disc-3',
        name: '10% Off Orders Over £50',
        description: 'Get 10% off your entire order when you spend £50 or more.',
        type: 'CART_THRESHOLD',
        active: true,
        minimumCartTotal: 5000, // £50 in pence
        percentageOff: 10,
      },
    ];

    for (const discount of seedData) {
      this.discounts.set(discount.id, discount);
    }
  }

  findAll(): Discount[] {
    return Array.from(this.discounts.values()).filter((d) => d.active);
  }

  findOne(id: string): Discount {
    const discount = this.discounts.get(id);
    if (!discount) {
      throw new NotFoundException(`Discount ${id} not found`);
    }
    return discount;
  }

  applyDiscounts(items: CartItem[], unitPrices: Record<string, number>): DiscountResult {
    const lineItemTotals: Record<string, number> = {};
    const discountsApplied: AppliedDiscount[] = [];

    // Step 1: compute base line totals
    for (const item of items) {
      lineItemTotals[item.productId] = unitPrices[item.productId] * item.quantity;
    }

    const activeDiscounts = this.findAll();

    // Step 2: apply product-level discounts
    for (const discount of activeDiscounts) {
      if (discount.type === 'PERCENTAGE_OFF_PRODUCT' && discount.productId && discount.percentageOff != null) {
        const item = items.find((i) => i.productId === discount.productId);
        if (item) {
          const original = lineItemTotals[item.productId];
          const saving = Math.round(original * (discount.percentageOff / 100));
          lineItemTotals[item.productId] = original - saving;
          discountsApplied.push({ discountId: discount.id, name: discount.name, savingInPence: saving });
        }
      }

      if (discount.type === 'BUY_N_GET_ONE_FREE' && discount.productId && discount.buyQuantity != null) {
        const item = items.find((i) => i.productId === discount.productId);
        if (item && item.quantity >= discount.buyQuantity + 1) {
          // number of free items = floor(quantity / (buyQuantity + 1))
          const freeItems = Math.floor(item.quantity / (discount.buyQuantity + 1));
          const unitPrice = unitPrices[item.productId];
          const saving = freeItems * unitPrice;
          lineItemTotals[item.productId] -= saving;
          discountsApplied.push({ discountId: discount.id, name: discount.name, savingInPence: saving });
        }
      }
    }

    // Step 3: compute subtotal after product discounts
    let subtotal = Object.values(lineItemTotals).reduce((sum, v) => sum + v, 0);

    // Step 4: apply cart-level threshold discounts
    for (const discount of activeDiscounts) {
      if (
        discount.type === 'CART_THRESHOLD' &&
        discount.minimumCartTotal != null &&
        discount.percentageOff != null &&
        subtotal >= discount.minimumCartTotal
      ) {
        const saving = Math.round(subtotal * (discount.percentageOff / 100));
        subtotal -= saving;
        discountsApplied.push({ discountId: discount.id, name: discount.name, savingInPence: saving });
      }
    }

    return { lineItemTotals, cartTotal: subtotal, discountsApplied };
  }
}
