import { ConflictException, BadRequestException, NotFoundException } from '@nestjs/common';
import { CartService } from './cart.service';
import { ProductsService } from '../products/products.service';
import { DiscountsService } from '../discounts/discounts.service';

describe('CartService', () => {
  let cartService: CartService;
  let productsService: ProductsService;
  let discountsService: DiscountsService;

  beforeEach(() => {
    productsService = new ProductsService();
    discountsService = new DiscountsService();
    cartService = new CartService(productsService, discountsService);
  });

  afterEach(() => {
    cartService.onModuleDestroy();
  });

  describe('createCart', () => {
    it('creates a cart and returns a cartId', () => {
      const result = cartService.createCart();
      expect(result.cartId).toBeDefined();
      expect(typeof result.cartId).toBe('string');
    });
  });

  describe('addItem', () => {
    it('adds an item to the cart and reserves stock', () => {
      const { cartId } = cartService.createCart();
      cartService.addItem(cartId, 'prod-1', 2);
      const product = productsService.findOne('prod-1');
      expect(product.reservedStock).toBe(2);
    });

    it('throws when quantity < 1', () => {
      const { cartId } = cartService.createCart();
      expect(() => cartService.addItem(cartId, 'prod-1', 0)).toThrow(BadRequestException);
    });

    it('throws when requesting more than available stock', () => {
      const { cartId } = cartService.createCart();
      expect(() => cartService.addItem(cartId, 'prod-1', 999)).toThrow(BadRequestException);
    });

    it('adding the same product twice accumulates quantity', () => {
      const { cartId } = cartService.createCart();
      cartService.addItem(cartId, 'prod-1', 3);
      cartService.addItem(cartId, 'prod-1', 5);
      const product = productsService.findOne('prod-1');
      expect(product.reservedStock).toBe(8);
    });
  });

  describe('updateItem', () => {
    it('sets absolute quantity and adjusts reservation', () => {
      const { cartId } = cartService.createCart();
      cartService.addItem(cartId, 'prod-1', 3);
      cartService.updateItem(cartId, 'prod-1', 5);
      const product = productsService.findOne('prod-1');
      expect(product.reservedStock).toBe(5);
    });

    it('releases partial reservation when quantity is reduced', () => {
      const { cartId } = cartService.createCart();
      cartService.addItem(cartId, 'prod-1', 5);
      cartService.updateItem(cartId, 'prod-1', 2);
      const product = productsService.findOne('prod-1');
      expect(product.reservedStock).toBe(2);
    });

    it('throws NotFoundException when item is not in cart', () => {
      const { cartId } = cartService.createCart();
      expect(() => cartService.updateItem(cartId, 'prod-1', 3)).toThrow(NotFoundException);
    });
  });

  describe('removeItem', () => {
    it('removes item and releases reservation', () => {
      const { cartId } = cartService.createCart();
      cartService.addItem(cartId, 'prod-1', 3);
      cartService.removeItem(cartId, 'prod-1');
      const product = productsService.findOne('prod-1');
      expect(product.reservedStock).toBe(0);
    });

    it('throws when item not in cart', () => {
      const { cartId } = cartService.createCart();
      expect(() => cartService.removeItem(cartId, 'prod-1')).toThrow(NotFoundException);
    });
  });

  describe('checkout', () => {
    it('successful checkout decrements stock and removes cart', () => {
      const { cartId } = cartService.createCart();
      cartService.addItem(cartId, 'prod-1', 2);
      const order = cartService.checkout(cartId);

      expect(order.orderId).toBeDefined();
      expect(order.items).toHaveLength(1);
      expect(order.items[0].quantity).toBe(2);

      const product = productsService.findOne('prod-1');
      expect(product.stock).toBe(48); // 50 - 2
      expect(product.reservedStock).toBe(0);

      // Cart should be deleted
      expect(() => cartService.getCart(cartId)).toThrow(NotFoundException);
    });

    it('throws ConflictException when stock is insufficient', () => {
      const { cartId } = cartService.createCart();
      cartService.addItem(cartId, 'prod-6', 8); // prod-6 has 8 in stock

      // Manually deplete stock to simulate race condition
      const product = productsService.findOne('prod-6');
      product.stock = 5; // now only 5 available but we reserved 8

      expect(() => cartService.checkout(cartId)).toThrow(ConflictException);

      // Reservation should be released after failed checkout
      expect(product.reservedStock).toBe(0);
    });

    it('throws BadRequestException for empty cart', () => {
      const { cartId } = cartService.createCart();
      expect(() => cartService.checkout(cartId)).toThrow(BadRequestException);
    });

    it('applies BOGO discount at checkout', () => {
      const { cartId } = cartService.createCart();
      cartService.addItem(cartId, 'prod-2', 3); // buy 2 get 1 free
      const order = cartService.checkout(cartId);
      expect(order.discountsApplied.some((d) => d.discountId === 'disc-2')).toBe(true);
      expect(order.totalInPence).toBe(849 * 2); // 3 items, pay for 2
    });
  });

  describe('inactivity release', () => {
    it('releases reservations and removes inactive carts', () => {
      const { cartId } = cartService.createCart();
      cartService.addItem(cartId, 'prod-1', 3);

      // Force lastActivityAt to be in the past
      const cart = cartService.getCart(cartId);
      cart.lastActivityAt = new Date(Date.now() - 3 * 60 * 1000); // 3 minutes ago

      cartService.releaseInactiveCarts();

      const product = productsService.findOne('prod-1');
      expect(product.reservedStock).toBe(0);
      expect(() => cartService.getCart(cartId)).toThrow(NotFoundException);
    });

    it('does not let an expired cart check out after its stock was bought elsewhere', () => {
      const a = cartService.createCart().cartId;
      cartService.addItem(a, 'prod-6', 8);
      cartService.getCart(a).lastActivityAt = new Date(Date.now() - 3 * 60 * 1000);
      cartService.releaseInactiveCarts();

      const b = cartService.createCart().cartId;
      cartService.addItem(b, 'prod-6', 8);
      cartService.checkout(b);

      expect(() => cartService.checkout(a)).toThrow(NotFoundException);
      expect(productsService.findOne('prod-6').stock).toBe(0); // not negative
    });

    it('does not release recently active carts', () => {
      const { cartId } = cartService.createCart();
      cartService.addItem(cartId, 'prod-1', 3);

      cartService.releaseInactiveCarts(); // cart is fresh, should not be released

      const product = productsService.findOne('prod-1');
      expect(product.reservedStock).toBe(3);
    });
  });
});
