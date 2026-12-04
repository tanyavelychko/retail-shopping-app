import { useCart } from '../context/CartContext';

export const CartExpiredNotice = () => {
  const { state, dismissExpired } = useCart();

  if (!state.cartExpired) return null;

  return (
    <div
      role="alert"
      className="flex items-start justify-between gap-3 bg-amber-50 p-3 text-sm text-warning"
    >
      <span>Your cart expired after 2 minutes of inactivity and its items were released.</span>
      <button type="button" onClick={dismissExpired} className="shrink-0 font-semibold underline">
        Dismiss
      </button>
    </div>
  );
};
