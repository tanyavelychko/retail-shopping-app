import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { checkout, isNotFoundError } from '../api/client';
import { useCart } from '../context/CartContext';
import { CartItemRow } from '../components/CartItemRow';
import { CartSummary } from '../components/CartSummary';
import { Spinner } from '../components/Spinner';
import type { CheckoutError, CheckoutResultState } from '../types';

const toCheckoutError = (err: unknown): CheckoutError => {
  const data = (err as { response?: { data?: Partial<CheckoutError> & { message?: unknown } } })
    ?.response?.data;
  return {
    reason:
      data?.reason ??
      (typeof data?.message === 'string' ? data.message : 'Something went wrong during checkout.'),
    insufficientItems: data?.insufficientItems ?? [],
  };
};

export const CartScreen = () => {
  const navigate = useNavigate();
  const { state, hydrated, refreshCart, updateCartItem, removeFromCart, clearCart } = useCart();
  const { cartId, cart, error } = state;

  const [initialLoading, setInitialLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState(false);

  // Fetch the cart once the persisted cart has been restored. Expiry after 2 idle minutes is
  // detected by the polling in CartProvider.
  useEffect(() => {
    if (!hydrated) return;
    const load = async () => {
      if (cartId) await refreshCart(cartId);
    };
    load()
      .catch(() => undefined)
      .finally(() => setInitialLoading(false));
    // Run once when hydration completes, as on mobile mount.
  }, [hydrated]);

  const handleQuantityChange = (productId: string, quantity: number) => {
    updateCartItem(productId, quantity).catch(() => undefined);
  };

  const handleRemove = (productId: string) => {
    removeFromCart(productId).catch(() => undefined);
  };

  const handleCheckout = async () => {
    if (!cartId) return;
    setCheckingOut(true);
    // The BFF deletes the cart on a failed checkout too, so the local cart is cleared either way.
    let result: CheckoutResultState;
    try {
      result = { order: await checkout(cartId) };
    } catch (err) {
      if (isNotFoundError(err)) {
        // The cart expired on the server: re-fetching flags it as expired and shows the notice.
        await refreshCart(cartId).catch(() => undefined);
        setCheckingOut(false);
        return;
      }
      result = { error: toCheckoutError(err) };
    }
    clearCart();
    navigate('/order', { replace: true, state: result });
  };

  if (!hydrated || initialLoading) {
    return (
      <div className="flex justify-center p-12 text-primary">
        <Spinner />
      </div>
    );
  }

  const hasUnavailableItems = cart?.items.some((i) => i.availableStock < i.quantity) ?? false;

  if (!cart || cart.items.length === 0) {
    return (
      <div className="flex justify-center p-12">
        <p className="text-base text-gray-500">Your cart is empty.</p>
      </div>
    );
  }

  return (
    <div>
      {error && <p className="bg-red-50 p-3 text-center text-sm text-danger">{error}</p>}
      {hasUnavailableItems && (
        <p className="bg-amber-50 p-3 text-center text-sm text-warning">
          Some items are no longer available. Remove them to proceed to checkout.
        </p>
      )}
      <ul className="flex flex-col gap-2.5 p-4">
        {cart.items.map((item) => (
          <li key={item.productId}>
            <CartItemRow
              item={item}
              onQuantityChange={(quantity) => handleQuantityChange(item.productId, quantity)}
              onRemove={() => handleRemove(item.productId)}
            />
          </li>
        ))}
      </ul>
      <div className="px-4 pb-4">
        <CartSummary
          subtotalInPence={cart.subtotalInPence}
          discountsApplied={cart.discountsApplied}
          totalInPence={cart.totalInPence}
          onCheckout={handleCheckout}
          checkingOut={checkingOut}
          checkoutDisabled={hasUnavailableItems}
        />
      </div>
    </div>
  );
};
