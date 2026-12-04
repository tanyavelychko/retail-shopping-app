import { QuantityPicker } from './QuantityPicker';
import { formatPrice } from '../utils/format';
import type { CartLineItem } from '../types';

interface Props {
  item: CartLineItem;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
}

export const CartItemRow = ({ item, onQuantityChange, onRemove }: Props) => {
  const unavailable = item.availableStock < item.quantity;

  return (
    <div className="flex flex-col gap-2.5 rounded-lg bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between">
        <span className="text-[15px] font-semibold">{item.name}</span>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${item.name}`}
          className="px-1 text-gray-500 hover:text-danger"
        >
          ✕
        </button>
      </div>
      <div className="flex items-center justify-between">
        <QuantityPicker value={item.quantity} max={item.availableStock} onChange={onQuantityChange} />
        <span className="text-base font-bold">{formatPrice(item.lineTotalInPence)}</span>
      </div>
      <p className="text-[13px] text-gray-500">{formatPrice(item.unitPriceInPence)} each</p>
      {unavailable && (
        <p className="text-[13px] text-danger">
          {item.availableStock === 0 ? 'Out of stock' : `Only ${item.availableStock} available`}
        </p>
      )}
    </div>
  );
};
