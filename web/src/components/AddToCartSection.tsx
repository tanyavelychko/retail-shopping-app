import { useEffect, useRef, useState } from 'react';
import { QuantityPicker } from './QuantityPicker';
import { Spinner } from './Spinner';

interface Props {
  available: number;
  onAdd: (quantity: number) => Promise<void>;
}

export const AddToCartSection = ({ available, onAdd }: Props) => {
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    },
    [],
  );

  const handleAdd = async () => {
    setAdding(true);
    setError(null);
    try {
      await onAdd(quantity);
      setAddedFeedback(true);
      if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
      feedbackTimer.current = setTimeout(() => setAddedFeedback(false), 2000);
    } catch (err) {
      const message = (err as { response?: { data?: { message?: unknown } } })?.response?.data?.message;
      setError(typeof message === 'string' ? message : 'Could not add this item to your cart.');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <QuantityPicker value={quantity} max={available} onChange={setQuantity} />
      <button
        type="button"
        onClick={handleAdd}
        disabled={adding}
        className="flex items-center justify-center rounded-lg bg-primary py-3.5 text-base font-bold text-white disabled:bg-primary-disabled"
      >
        {adding ? <Spinner className="h-6 w-6" /> : addedFeedback ? '✓ Added to cart' : 'Add to cart'}
      </button>
      {error && <p role="alert" className="text-center text-[15px] text-danger">{error}</p>}
    </div>
  );
};
