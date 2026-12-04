import type { CheckoutError } from '../types';

interface Props {
  error: CheckoutError;
  onBack: () => void;
}

export const OrderFailure = ({ error, onBack }: Props) => (
  <div className="flex flex-col gap-3 p-6">
    <h2 className="text-[26px] font-bold text-danger">Checkout failed</h2>
    <p className="text-[15px] text-gray-600">{error.reason}</p>

    {error.insufficientItems.length > 0 && (
      <section className="flex flex-col gap-2.5 rounded-lg bg-white p-4 shadow-sm">
        <h3 className="text-[13px] font-bold uppercase tracking-wide text-gray-500">Unavailable items</h3>
        {error.insufficientItems.map((item) => (
          <div key={item.productId} className="flex flex-col">
            <span className="text-[15px] font-semibold">{item.name}</span>
            <span className="text-[13px] text-danger">
              Requested {item.requested}, only {item.available} available
            </span>
          </div>
        ))}
      </section>
    )}

    <p className="text-sm text-gray-500">Your cart has been cleared. Please start a new cart.</p>

    <button
      type="button"
      onClick={onBack}
      className="w-full rounded-lg bg-primary py-3.5 text-base font-bold text-white"
    >
      Back to products
    </button>
  </div>
);
