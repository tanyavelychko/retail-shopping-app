import axios from 'axios';

const BASE_URL = 'http://localhost:3000';

export const isNotFoundError = (err: unknown): boolean =>
  (err as { response?: { status?: number } })?.response?.status === 404;

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});


export const getProducts = () => apiClient.get('/products').then((r) => r.data);
export const getProduct = (id: string) => apiClient.get(`/products/${id}`).then((r) => r.data);


export const getDiscounts = () => apiClient.get('/discounts').then((r) => r.data);


export const createCart = () => apiClient.post('/cart').then((r) => r.data);

export const getCart = (cartId: string) => apiClient.get(`/cart/${cartId}`).then((r) => r.data);

export const addItem = (cartId: string, productId: string, quantity: number) =>
  apiClient.post(`/cart/${cartId}/items`, { productId, quantity }).then((r) => r.data);

export const updateItem = (cartId: string, productId: string, quantity: number) =>
  apiClient.patch(`/cart/${cartId}/items/${productId}`, { quantity }).then((r) => r.data);

export const removeItem = (cartId: string, productId: string) =>
  apiClient.delete(`/cart/${cartId}/items/${productId}`);

export const checkout = (cartId: string) =>
  apiClient.post(`/cart/${cartId}/checkout`).then((r) => r.data);
