import { DiscountsService } from './discounts.service';
import type { CartItem } from '../cart/cart.entity';

describe('DiscountsService', () => {
  let service: DiscountsService;

  beforeEach(() => {
    service = new DiscountsService();
  });

  it('returns all active discounts', () => {
    const discounts = service.findAll();
    expect(discounts.length).toBe(3);
    expect(discounts.every((d) => d.active)).toBe(true);
  });

  it('throws NotFoundException for unknown discount', () => {
    expect(() => service.findOne('nonexistent')).toThrow();
  });

  describe('PERCENTAGE_OFF_PRODUCT (disc-1: 20% off prod-3)', () => {
    it('applies percentage discount to matching product', () => {
      const items: CartItem[] = [{ productId: 'prod-3', quantity: 1 }];
      const unitPrices = { 'prod-3': 3499 };
      const result = service.applyDiscounts(items, unitPrices);
      // 20% of 3499 = 699.8 → rounded = 700
      expect(result.discountsApplied).toHaveLength(1);
      expect(result.discountsApplied[0].discountId).toBe('disc-1');
      expect(result.discountsApplied[0].savingInPence).toBe(700);
      expect(result.cartTotal).toBe(2799);
    });

    it('does not apply discount to non-matching product', () => {
      const items: CartItem[] = [{ productId: 'prod-1', quantity: 1 }];
      const unitPrices = { 'prod-1': 1299 };
      const result = service.applyDiscounts(items, unitPrices);
      expect(result.discountsApplied).toHaveLength(0);
      expect(result.cartTotal).toBe(1299);
    });
  });

  describe('BUY_N_GET_ONE_FREE (disc-2: buy 2 prod-2 get 1 free)', () => {
    it('gives 1 free item when 3 are in the cart', () => {
      const items: CartItem[] = [{ productId: 'prod-2', quantity: 3 }];
      const unitPrices = { 'prod-2': 849 };
      const result = service.applyDiscounts(items, unitPrices);
      expect(result.discountsApplied).toHaveLength(1);
      expect(result.discountsApplied[0].discountId).toBe('disc-2');
      expect(result.discountsApplied[0].savingInPence).toBe(849); // 1 free item
      expect(result.cartTotal).toBe(849 * 2);
    });

    it('gives 2 free items when 6 are in the cart', () => {
      const items: CartItem[] = [{ productId: 'prod-2', quantity: 6 }];
      const unitPrices = { 'prod-2': 849 };
      const result = service.applyDiscounts(items, unitPrices);
      expect(result.discountsApplied[0].savingInPence).toBe(849 * 2);
      expect(result.cartTotal).toBe(849 * 4);
    });

    it('does not apply when quantity is below threshold', () => {
      const items: CartItem[] = [{ productId: 'prod-2', quantity: 2 }];
      const unitPrices = { 'prod-2': 849 };
      const result = service.applyDiscounts(items, unitPrices);
      expect(result.discountsApplied).toHaveLength(0);
      expect(result.cartTotal).toBe(849 * 2);
    });
  });

  describe('CART_THRESHOLD (disc-3: 10% off when cart >= £50)', () => {
    it('applies cart threshold discount when subtotal meets minimum', () => {
      // £52 worth of prod-5 (2999 x 2 = 5998 pence = ~£60)
      const items: CartItem[] = [{ productId: 'prod-5', quantity: 2 }];
      const unitPrices = { 'prod-5': 2999 };
      const result = service.applyDiscounts(items, unitPrices);
      // subtotal = 5998, 10% off = 599.8 → 600
      const thresholdDiscount = result.discountsApplied.find((d) => d.discountId === 'disc-3');
      expect(thresholdDiscount).toBeDefined();
      expect(thresholdDiscount!.savingInPence).toBe(600);
      expect(result.cartTotal).toBe(5398);
    });

    it('does not apply cart threshold when subtotal is below minimum', () => {
      const items: CartItem[] = [{ productId: 'prod-1', quantity: 1 }];
      const unitPrices = { 'prod-1': 1299 };
      const result = service.applyDiscounts(items, unitPrices);
      expect(result.discountsApplied).toHaveLength(0);
    });

    it('stacks product discount and cart threshold discount', () => {
      // 2x Wireless Earbuds (3499 each) = 6998 pence
      // 20% off earbuds → saving 1400 (2 x 700), subtotal after = 5598
      // 5598 >= 5000 → 10% cart discount = 560
      const items: CartItem[] = [{ productId: 'prod-3', quantity: 2 }];
      const unitPrices = { 'prod-3': 3499 };
      const result = service.applyDiscounts(items, unitPrices);
      expect(result.discountsApplied).toHaveLength(2);
      const saving1 = result.discountsApplied[0].savingInPence;
      const saving2 = result.discountsApplied[1].savingInPence;
      expect(saving1).toBe(1400); // 20% off 6998
      const afterProduct = 6998 - 1400; // 5598
      const expectedCartSaving = Math.round(afterProduct * 0.1); // 560
      expect(saving2).toBe(expectedCartSaving);
      expect(result.cartTotal).toBe(afterProduct - expectedCartSaving);
    });
  });
});
