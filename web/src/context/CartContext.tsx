import { createContext, useCallback, useContext, useEffect, useReducer, useState } from 'react';
import type { ReactNode } from 'react';
import type { CartResponse } from '../types';
import * as api from '../api/client';

const CART_ID_KEY = 'cartId';

// Matches the BFF's cleanup interval. GET /cart/:id does not count as cart activity,
// so polling never keeps a cart alive.
const CART_POLL_MS = 30 * 1000;

const readStoredCartId = (): string | null => {
  try {
    return localStorage.getItem(CART_ID_KEY);
  } catch {
    return null;
  }
};

const writeStoredCartId = (cartId: string | null): void => {
  try {
    if (cartId) localStorage.setItem(CART_ID_KEY, cartId);
    else localStorage.removeItem(CART_ID_KEY);
  } catch {
    // storage unavailable (private mode etc.) - the cart just won't survive a reload
  }
};

export interface CartState {
  cartId: string | null;
  cart: CartResponse | null;
  loading: boolean;
  error: string | null;
  /** The cart was removed by the BFF (2 minutes of inactivity); drives the "expired" notice. */
  cartExpired: boolean;
}

const initialState: CartState = {
  cartId: null,
  cart: null,
  loading: false,
  error: null,
  cartExpired: false,
};

export type CartAction =
  | { type: 'SET_LOADING' }
  | { type: 'SET_CART'; payload: { cartId: string; cart: CartResponse } }
  | { type: 'CLEAR_CART' }
  | { type: 'SET_ERROR'; payload: string }
  | { type: 'CART_EXPIRED' }
  | { type: 'DISMISS_EXPIRED' };

export const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: true, error: null };
    case 'SET_CART':
      return {
        ...state,
        loading: false,
        error: null,
        cartId: action.payload.cartId,
        cart: action.payload.cart,
      };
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

const extractErrorMessage = (err: unknown, fallback: string): string => {
  if (typeof err === 'object' && err !== null && 'response' in err) {
    const { message } = (err as { response?: { data?: { message?: unknown } } }).response?.data ?? {};
    if (typeof message === 'string') return message;
    if (Array.isArray(message)) return message.join(', ');
  }
  return fallback;
};

type Dispatch = React.Dispatch<CartAction>;

const cartIsGone = async (cartId: string): Promise<boolean> => {
  try {
    await api.getCart(cartId);
    return false;
  } catch (err) {
    return api.isNotFoundError(err);
  }
};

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
  /** True once the persisted cart (if any) has been restored from storage / the BFF. */
  hydrated: boolean;
  totalItems: number;
  ensureCart: () => Promise<string>;
  refreshCart: (cartId: string) => Promise<void>;
  addToCart: (productId: string, quantity: number) => Promise<void>;
  updateCartItem: (productId: string, quantity: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  clearCart: () => void;
  dismissExpired: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);
  const [storedCartId] = useState(readStoredCartId);
  const [hydrated, setHydrated] = useState(storedCartId === null);

  // Restore the cart persisted from a previous visit.
  useEffect(() => {
    if (!storedCartId) return;
    let cancelled = false;
    api
      .getCart(storedCartId)
      .then((cart) => {
        if (!cancelled) dispatch({ type: 'SET_CART', payload: { cartId: storedCartId, cart } });
      })
      .catch(() => {
        writeStoredCartId(null);
      })
      .finally(() => {
        if (!cancelled) setHydrated(true);
      });
    return () => {
      cancelled = true;
    };
  }, [storedCartId]);

  // Persist the cart id (only after restore, so we never wipe it before it was read).
  useEffect(() => {
    if (!hydrated) return;
    writeStoredCartId(state.cartId);
  }, [state.cartId, hydrated]);

  const ensureCart = useCallback(async (): Promise<string> => {
    if (state.cartId) return state.cartId;

    const { cartId } = await api.createCart();
    const emptyCart: CartResponse = {
      cartId,
      items: [],
      subtotalInPence: 0,
      discountsApplied: [],
      totalInPence: 0,
    };
    dispatch({ type: 'SET_CART', payload: { cartId, cart: emptyCart } });

    return cartId;
  }, [state.cartId]);

  const refreshCart = useCallback(async (cartId: string): Promise<void> => {
    await withLoading(
      dispatch,
      async () => {
        try {
          const cart = await api.getCart(cartId);
          dispatch({ type: 'SET_CART', payload: { cartId, cart } });
        } catch (err) {
          if (api.isNotFoundError(err)) {
            // The BFF no longer has this cart (it expired after 2 minutes of inactivity).
            dispatch({ type: 'CART_EXPIRED' });
            return;
          }
          throw err;
        }
      },
      'Failed to load cart',
    );
  }, []);

  const addToCart = useCallback(
    async (productId: string, quantity: number): Promise<void> => {
      await withLoading(
        dispatch,
        async () => {
          let cartId = await ensureCart();
          try {
            await api.addItem(cartId, productId, quantity);
          } catch (err) {
            if (!api.isNotFoundError(err) || !(await cartIsGone(cartId))) throw err;
            // The cart expired while the user was browsing: tell them, then start a fresh one.
            dispatch({ type: 'CART_EXPIRED' });
            cartId = (await api.createCart()).cartId;
            await api.addItem(cartId, productId, quantity);
          }
          await refreshCart(cartId);
        },
        'Failed to add item',
      );
    },
    [ensureCart, refreshCart],
  );

  const updateCartItem = useCallback(
    async (productId: string, quantity: number): Promise<void> => {
      if (!state.cartId) return;
      const cartId = state.cartId;

      await withLoading(
        dispatch,
        async () => {
          try {
            await api.updateItem(cartId, productId, quantity);
          } catch (err) {
            if (!api.isNotFoundError(err)) throw err;
          }
          // Re-fetching shows the real state (or flags the cart as expired on a 404).
          await refreshCart(cartId);
        },
        'Failed to update item',
      );
    },
    [state.cartId, refreshCart],
  );

  const removeFromCart = useCallback(
    async (productId: string): Promise<void> => {
      if (!state.cartId) return;
      const cartId = state.cartId;

      await withLoading(
        dispatch,
        async () => {
          try {
            await api.removeItem(cartId, productId);
          } catch (err) {
            if (!api.isNotFoundError(err)) throw err;
          }
          await refreshCart(cartId);
        },
        'Failed to remove item',
      );
    },
    [state.cartId, refreshCart],
  );

  const clearCart = useCallback(() => dispatch({ type: 'CLEAR_CART' }), []);
  const dismissExpired = useCallback(() => dispatch({ type: 'DISMISS_EXPIRED' }), []);

  // The BFF drops a cart after 2 idle minutes. Poll so the UI notices even if the user is idle.
  useEffect(() => {
    const cartId = state.cartId;
    if (!cartId) return;
    const id = setInterval(async () => {
      try {
        const cart = await api.getCart(cartId);
        dispatch({ type: 'SET_CART', payload: { cartId, cart } });
      } catch (err) {
        if (api.isNotFoundError(err)) dispatch({ type: 'CART_EXPIRED' });
      }
    }, CART_POLL_MS);
    return () => clearInterval(id);
  }, [state.cartId]);

  const totalItems = state.cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

  return (
    <CartContext.Provider
      value={{
        state,
        hydrated,
        totalItems,
        ensureCart,
        refreshCart,
        addToCart,
        updateCartItem,
        removeFromCart,
        clearCart,
        dismissExpired,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = (): CartContextValue => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
