import { useCart } from '../context/CartContext';

export const CartHeaderButton = ({ onClick }: { onClick: () => void }) => {
  const { totalItems } = useCart();

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Cart, ${totalItems} item${totalItems === 1 ? '' : 's'}`}
      className="relative h-8 w-8 text-2xl leading-none"
    >
      <span aria-hidden="true">🛒</span>
      {totalItems > 0 && (
        <span
          aria-hidden="true"
          className="absolute -right-2 -top-1 min-w-4 rounded-full bg-danger px-1 text-center text-[11px] font-bold leading-4 text-white"
        >
          {totalItems}
        </span>
      )}
    </button>
  );
};
