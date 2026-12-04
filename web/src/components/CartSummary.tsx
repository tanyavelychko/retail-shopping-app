import { formatPrice } from '../utils/format';
import { Spinner } from './Spinner';
import type { AppliedDiscount } from '../types';

interface Props {
  subtotalInPence: number;
  discountsApplied: AppliedDiscount[];
  totalInPence: number;
  onCheckout: () => void;
  checkingOut: boolean;
  checkoutDisabled?: boolean;
}

export const CartSummary = ({
  subtotalInPence,
  discountsApplied,
  totalInPence,
  onCheckout,
  checkingOut,
  checkoutDisabled = false,
}: Props) => (
  <div className="flex flex-col gap-2.5 rounded-lg bg-white p-4 shadow-sm">
    <div className="flex items-center justify-between text-[15px] text-gray-600">
      <span>Subtotal</span>
      <span>{formatPrice(subtotalInPence)}</span>
    </div>

    {discountsApplied.map((d) => (
      <div key={d.discountId} className="flex items-center justify-between text-sm text-discount">
        <span className="mr-2 flex-1">{d.name}</span>
        <span className="font-semibold">−{formatPrice(d.savingInPence)}</span>
      </div>
    ))}

    <hr className="border-gray-200" />

    <div className="flex items-center justify-between text-[17px] font-bold">
      <span>Total</span>
      <span>{formatPrice(totalInPence)}</span>
    </div>

    <button
      type="button"
      onClick={onCheckout}
      disabled={checkingOut || checkoutDisabled}
      className="mt-1 flex items-center justify-center rounded-lg bg-primary py-3.5 text-base font-bold text-white disabled:cursor-not-allowed disabled:bg-primary-disabled"
    >
      {checkingOut ? <Spinner className="h-6 w-6" /> : 'Checkout'}
    </button>
  </div>
);
