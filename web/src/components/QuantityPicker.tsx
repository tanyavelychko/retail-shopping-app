interface Props {
  value: number;
  max: number;
  min?: number;
  onChange: (value: number) => void;
}

const buttonClass =
  'flex h-10 w-10 items-center justify-center rounded-full bg-primary text-xl font-bold text-white ' +
  'disabled:cursor-not-allowed disabled:bg-gray-300';

export const QuantityPicker = ({ value, max, min = 1, onChange }: Props) => (
  <div className="flex items-center justify-center gap-6">
    <button
      type="button"
      className={buttonClass}
      aria-label="Decrease quantity"
      onClick={() => onChange(value - 1)}
      disabled={value <= min}
    >
      −
    </button>

    <span className="min-w-6 text-center text-lg font-semibold" aria-live="polite">
      {value}
    </span>

    <button
      type="button"
      className={buttonClass}
      aria-label="Increase quantity"
      onClick={() => onChange(value + 1)}
      disabled={value >= max}
    >
      +
    </button>
  </div>
);
