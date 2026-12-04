import axios from 'axios';
import type { CartResponse, Discount, OrderSummary, Product } from '../types';

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';

export const isNotFoundError = (err: unknown): boolean =>
  (err as { response?: { status?: number } })?.response?.status === 404;

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

export const getProducts = (): Promise<Product[]> =>
  apiClient.get('/products').then((r) => r.data);
export const getProduct = (id: string): Promise<Product> =>
  apiClient.get(`/products/${id}`).then((r) => r.data);

export const getDiscounts = (): Promise<Discount[]> =>
  apiClient.get('/discounts').then((r) => r.data);

export const createCart = (): Promise<{ cartId: string }> =>
  apiClient.post('/cart').then((r) => r.data);

export const getCart = (cartId: string): Promise<CartResponse> =>
  apiClient.get(`/cart/${cartId}`).then((r) => r.data);

export const addItem = (cartId: string, productId: string, quantity: number) =>
  apiClient.post(`/cart/${cartId}/items`, { productId, quantity }).then((r) => r.data);

export const updateItem = (cartId: string, productId: string, quantity: number) =>
  apiClient.patch(`/cart/${cartId}/items/${productId}`, { quantity }).then((r) => r.data);

export const removeItem = (cartId: string, productId: string) =>
  apiClient.delete(`/cart/${cartId}/items/${productId}`);

export const checkout = (cartId: string): Promise<OrderSummary> =>
  apiClient.post(`/cart/${cartId}/checkout`).then((r) => r.data);
