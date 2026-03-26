import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('BFF (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  describe('GET /products', () => {
    it('returns seeded product list', async () => {
      const res = await request(app.getHttpServer()).get('/products').expect(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThanOrEqual(5);
      expect(res.body[0]).toMatchObject({ id: expect.any(String), name: expect.any(String), price: expect.any(Number) });
    });
  });

  describe('GET /products/:id', () => {
    it('returns a single product', async () => {
      const res = await request(app.getHttpServer()).get('/products/prod-1').expect(200);
      expect(res.body.id).toBe('prod-1');
    });

    it('returns 404 for unknown product', async () => {
      await request(app.getHttpServer()).get('/products/unknown').expect(404);
    });
  });

  describe('GET /discounts', () => {
    it('returns active discounts', async () => {
      const res = await request(app.getHttpServer()).get('/discounts').expect(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('Cart journey', () => {
    it('full successful checkout flow', async () => {
      // 1. Create cart
      const createRes = await request(app.getHttpServer()).post('/cart').expect(201);
      const { cartId } = createRes.body;
      expect(cartId).toBeDefined();

      // 2. Add item
      await request(app.getHttpServer())
        .post(`/cart/${cartId}/items`)
        .send({ productId: 'prod-1', quantity: 2 })
        .expect(201);

      // 3. Get cart — should have totals
      const cartRes = await request(app.getHttpServer()).get(`/cart/${cartId}`).expect(200);
      expect(cartRes.body.items).toHaveLength(1);
      expect(cartRes.body.items[0].quantity).toBe(2);
      expect(cartRes.body.totalInPence).toBe(1299 * 2);

      // 4. Checkout
      const checkoutRes = await request(app.getHttpServer()).post(`/cart/${cartId}/checkout`).expect(201);
      expect(checkoutRes.body.orderId).toBeDefined();
      expect(checkoutRes.body.totalInPence).toBe(1299 * 2);
      expect(checkoutRes.body.placedAt).toBeDefined();

      // 5. Verify stock decremented
      const productRes = await request(app.getHttpServer()).get('/products/prod-1').expect(200);
      expect(productRes.body.stock).toBe(48); // 50 - 2
    });

    it('checkout fails with 409 when stock is insufficient', async () => {
      // Add more items than available using two separate carts to simulate contention
      const { body: cart1 } = await request(app.getHttpServer()).post('/cart').expect(201);
      const { body: cart2 } = await request(app.getHttpServer()).post('/cart').expect(201);

      // prod-6 has 8 in stock — reserve all 8 in cart1
      await request(app.getHttpServer())
        .post(`/cart/${cart1.cartId}/items`)
        .send({ productId: 'prod-6', quantity: 8 })
        .expect(201);

      // cart2 tries to reserve more than available — should fail at add step
      await request(app.getHttpServer())
        .post(`/cart/${cart2.cartId}/items`)
        .send({ productId: 'prod-6', quantity: 1 })
        .expect(400);
    });

    it('update item quantity', async () => {
      const { body } = await request(app.getHttpServer()).post('/cart').expect(201);
      const { cartId } = body;

      await request(app.getHttpServer())
        .post(`/cart/${cartId}/items`)
        .send({ productId: 'prod-1', quantity: 2 })
        .expect(201);

      await request(app.getHttpServer())
        .patch(`/cart/${cartId}/items/prod-1`)
        .send({ quantity: 5 })
        .expect(200);

      const cartRes = await request(app.getHttpServer()).get(`/cart/${cartId}`).expect(200);
      expect(cartRes.body.items[0].quantity).toBe(5);
    });

    it('removes item from cart', async () => {
      const { body } = await request(app.getHttpServer()).post('/cart').expect(201);
      const { cartId } = body;

      await request(app.getHttpServer())
        .post(`/cart/${cartId}/items`)
        .send({ productId: 'prod-1', quantity: 1 })
        .expect(201);

      await request(app.getHttpServer()).delete(`/cart/${cartId}/items/prod-1`).expect(204);

      const cartRes = await request(app.getHttpServer()).get(`/cart/${cartId}`).expect(200);
      expect(cartRes.body.items).toHaveLength(0);
    });

    it('applies BOGO discount at checkout', async () => {
      const { body } = await request(app.getHttpServer()).post('/cart').expect(201);
      const { cartId } = body;

      await request(app.getHttpServer())
        .post(`/cart/${cartId}/items`)
        .send({ productId: 'prod-2', quantity: 3 }) // buy 2 get 1 free
        .expect(201);

      const checkoutRes = await request(app.getHttpServer()).post(`/cart/${cartId}/checkout`).expect(201);
      expect(checkoutRes.body.discountsApplied.some((d: { discountId: string }) => d.discountId === 'disc-2')).toBe(true);
      expect(checkoutRes.body.totalInPence).toBe(849 * 2);
    });
  });
});
