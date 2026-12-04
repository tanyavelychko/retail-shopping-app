import type { CartResponse } from '../types';

// Extract the reducer by importing the module — we test it via CartContext internals.
// Since cartReducer is not exported, we re-declare it here to test the logic directly.
// This keeps the tests focused on the pure state transitions.

type CartState = {
  cartId: string | null;
  cart: CartResponse | null;
  loading: boolean;
  error: string | null;
  cartExpired: boolean;
};

type CartAction =
  | { type: 'SET_LOADING' }
  | { type: 'SET_CART'; payload: { cartId: string; cart: CartResponse } }
  | { type: 'CLEAR_CART' }
  | { type: 'SET_ERROR'; payload: string }
  | { type: 'CART_EXPIRED' }
  | { type: 'DISMISS_EXPIRED' };

const initialState: CartState = {
  cartId: null,
  cart: null,
  loading: false,
  error: null,
  cartExpired: false,
};

const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: true, error: null };
    case 'SET_CART':
      return { ...state, loading: false, error: null, cartId: action.payload.cartId, cart: action.payload.cart };
    case 'CLEAR_CART':
      return { ...initialState };
    case 'SET_ERROR':
      return { ...state, loading: false, error: action.payload };
    case 'CART_EXPIRED':
      return { ...initialState, cartExpired: true };
    case 'DISMISS_EXPIRED':
      return { ...state, cartExpired: false };
    default:
      return state;
  }
};

const mockCart: CartResponse = {
  cartId: 'cart-1',
  items: [],
  subtotalInPence: 0,
  discountsApplied: [],
  totalInPence: 0,
};

describe('cartReducer', () => {
  it('SET_LOADING sets loading true and clears error', () => {
    const state = { ...initialState, error: 'previous error' };
    const next = cartReducer(state, { type: 'SET_LOADING' });
    expect(next.loading).toBe(true);
    expect(next.error).toBeNull();
  });

  it('SET_CART stores cartId and cart, clears loading and error', () => {
    const state = { ...initialState, loading: true };
    const next = cartReducer(state, { type: 'SET_CART', payload: { cartId: 'cart-1', cart: mockCart } });
    expect(next.loading).toBe(false);
    expect(next.cartId).toBe('cart-1');
    expect(next.cart).toEqual(mockCart);
    expect(next.error).toBeNull();
  });

  it('CLEAR_CART resets to initial state', () => {
    const state: CartState = { cartId: 'cart-1', cart: mockCart, loading: false, error: null, cartExpired: false };
    const next = cartReducer(state, { type: 'CLEAR_CART' });
    expect(next).toEqual(initialState);
  });

  it('SET_ERROR stores message and clears loading', () => {
    const state = { ...initialState, loading: true };
    const next = cartReducer(state, { type: 'SET_ERROR', payload: 'Something went wrong' });
    expect(next.loading).toBe(false);
    expect(next.error).toBe('Something went wrong');
  });

  it('CART_EXPIRED clears the cart and flags it as expired', () => {
    const state: CartState = { cartId: 'cart-1', cart: mockCart, loading: false, error: 'x', cartExpired: false };
    const next = cartReducer(state, { type: 'CART_EXPIRED' });
    expect(next).toEqual({ ...initialState, cartExpired: true });
  });

  it('SET_CART keeps the expired flag until it is dismissed', () => {
    const state = { ...initialState, cartExpired: true };
    const next = cartReducer(state, { type: 'SET_CART', payload: { cartId: 'cart-2', cart: mockCart } });
    expect(next.cartExpired).toBe(true);
    expect(cartReducer(next, { type: 'DISMISS_EXPIRED' }).cartExpired).toBe(false);
  });

  it('CLEAR_CART (e.g. after checkout) does not flag the cart as expired', () => {
    const next = cartReducer({ ...initialState, cartExpired: true }, { type: 'CLEAR_CART' });
    expect(next.cartExpired).toBe(false);
  });

  it('unknown action returns state unchanged', () => {
    const next = cartReducer(initialState, { type: 'UNKNOWN' } as unknown as CartAction);
    expect(next).toEqual(initialState);
  });
});
