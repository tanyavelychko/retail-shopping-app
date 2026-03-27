import React, { createContext, useContext, useReducer, useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { CartResponse } from '../types';
import * as api from '../api/client';

const CART_ID_KEY = 'cartId';

interface CartState {
  cartId: string | null;
  cart: CartResponse | null;
  loading: boolean;
  error: string | null;
}

const initialState: CartState = {
  cartId: null,
  cart: null,
  loading: false,
  error: null,
};

type CartAction =
  | { type: 'SET_LOADING' }
  | { type: 'SET_CART'; payload: { cartId: string; cart: CartResponse } }
  | { type: 'CLEAR_CART' }
  | { type: 'SET_ERROR'; payload: string };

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
    default:
      return state;
  }
};

const extractErrorMessage = (err: unknown, fallback: string): string => {
  if (typeof err === 'object' && err !== null && 'response' in err) {
    const { message } = (err as { response: { data?: { message?: unknown } } }).response.data ?? {};
    if (typeof message === 'string') return message;
    if (Array.isArray(message)) return message.join(', ');
  }
  return fallback;
};

type Dispatch = React.Dispatch<CartAction>;

const withLoading = async <T,>(
  dispatch: Dispatch,
  fn: () => Promise<T>,
  fallback: string,
): Promise<T> => {
  dispatch({ type: 'SET_LOADING' });
  try {
    return await fn();
  } catch (err) {
    dispatch({ type: 'SET_ERROR', payload: extractErrorMessage(err, fallback) });
    throw err;
  }
};

interface CartContextValue {
  state: CartState;
  totalItems: number;
  ensureCart: () => Promise<string>;
  refreshCart: (cartId: string) => Promise<void>;
  addToCart: (productId: string, quantity: number) => Promise<void>;
  updateCartItem: (productId: string, quantity: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export const CartProvider = ({ children }: { children: React.ReactNode }): React.JSX.Element => {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  useEffect(() => {
    const restore = async (): Promise<void> => {
      const stored = await AsyncStorage.getItem(CART_ID_KEY);
      if (!stored) return;
      try {
        const cart = await api.getCart(stored);
        dispatch({ type: 'SET_CART', payload: { cartId: stored, cart } });
      } catch {
        await AsyncStorage.removeItem(CART_ID_KEY);
      }
    };
    restore();
  }, []);

  useEffect(() => {
    if (state.cartId) {
      AsyncStorage.setItem(CART_ID_KEY, state.cartId);
    } else {
      AsyncStorage.removeItem(CART_ID_KEY);
    }
  }, [state.cartId]);

  const ensureCart = useCallback(async (): Promise<string> => {
    if (state.cartId) return state.cartId;
    
    const { cartId } = await api.createCart();
    const emptyCart: CartResponse = { cartId, items: [], subtotalInPence: 0, discountsApplied: [], totalInPence: 0 };
    dispatch({ type: 'SET_CART', payload: { cartId, cart: emptyCart } });

    return cartId;
  }, [state.cartId]);

  const refreshCart = useCallback(async (cartId: string): Promise<void> => {
    await withLoading(dispatch, async () => {
      try {
        const cart = await api.getCart(cartId);
        dispatch({ type: 'SET_CART', payload: { cartId, cart } });
      } catch (err) {
        if ((err as { response?: { status?: number } })?.response?.status === 404) {
          dispatch({ type: 'CLEAR_CART' });
          return;
        }
        throw err;
      }
    }, 'Failed to load cart');
  }, []);

  const addToCart = useCallback(async (productId: string, quantity: number): Promise<void> => {
    await withLoading(dispatch, async () => {
      const cartId = await ensureCart();
      await api.addItem(cartId, productId, quantity);
      await refreshCart(cartId);
    }, 'Failed to add item');
  }, [ensureCart, refreshCart]);

  const updateCartItem = useCallback(async (productId: string, quantity: number): Promise<void> => {
    if (!state.cartId) return;

    const cartId = state.cartId;

    await withLoading(dispatch, async () => {
      await api.updateItem(cartId, productId, quantity);
      await refreshCart(cartId);
    }, 'Failed to update item');
  }, [state.cartId, refreshCart]);

  const removeFromCart = useCallback(async (productId: string): Promise<void> => {
    if (!state.cartId) return;

    const cartId = state.cartId;
    
    await withLoading(dispatch, async () => {
      await api.removeItem(cartId, productId);
      await refreshCart(cartId);
    }, 'Failed to remove item');
  }, [state.cartId, refreshCart]);

  const clearCart = useCallback(() => dispatch({ type: 'CLEAR_CART' }), []);

  const totalItems = state.cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

  return (
    <CartContext.Provider value={{ state, totalItems, ensureCart, refreshCart, addToCart, updateCartItem, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = (): CartContextValue => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
