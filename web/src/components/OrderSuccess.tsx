import { formatDate, formatPrice } from '../utils/format';
import type { OrderSummary } from '../types';

interface Props {
  order: OrderSummary;
  onContinue: () => void;
}

const sectionClass = 'mt-4 flex flex-col gap-2.5 rounded-lg bg-white p-4 shadow-sm';

export const OrderSuccess = ({ order, onContinue }: Props) => (
  <div className="p-6">
    <h2 className="mb-1 text-[26px] font-bold text-success">Order confirmed</h2>
    <p className="text-[13px] tracking-wider text-gray-500">#{order.orderId.slice(0, 8).toUpperCase()}</p>
    <p className="mb-2 text-[13px] text-gray-500">{formatDate(order.placedAt)}</p>

    <section className={sectionClass}>
      <h3 className="mb-1 text-[13px] font-bold uppercase tracking-wide text-gray-500">Items</h3>
      {order.items.map((item) => (
        <div key={item.productId} className="flex justify-between text-[15px]">
          <span className="mr-2 flex-1">
            {item.name} × {item.quantity}
          </span>
          <span className="font-semibold">{formatPrice(item.lineTotalInPence)}</span>
        </div>
      ))}
    </section>

    <section className={sectionClass}>
      <div className="flex justify-between text-[15px] text-gray-600">
        <span>Subtotal</span>
        <span>{formatPrice(order.subtotalInPence)}</span>
      </div>
      {order.discountsApplied.map((d) => (
        <div key={d.discountId} className="flex justify-between text-sm text-discount">
          <span className="mr-2 flex-1">{d.name}</span>
          <span className="font-semibold">−{formatPrice(d.savingInPence)}</span>
        </div>
      ))}
      <hr className="border-gray-200" />
      <div className="flex justify-between text-[17px] font-bold">
        <span>Total</span>
        <span>{formatPrice(order.totalInPence)}</span>
      </div>
    </section>

    <button
      type="button"
      onClick={onContinue}
      className="mt-6 w-full rounded-lg bg-primary py-3.5 text-base font-bold text-white"
    >
      Continue shopping
    </button>
  </div>
);
