import { formatPrice } from '../utils/format';
import type { Product } from '../types';

export const ProductInfo = ({ product }: { product: Product }) => {
  const available = product.stock - product.reservedStock;
  const outOfStock = available <= 0;

  return (
    <div className="mb-4 rounded-lg bg-white p-4 shadow-sm">
      <h2 className="text-xl font-bold">{product.name}</h2>
      <p className="mt-1 text-lg font-bold">{formatPrice(product.price)}</p>
      <p className="mt-2 text-gray-600">{product.description}</p>
      <p className={`mt-2 text-sm ${outOfStock ? 'text-danger' : 'text-discount'}`}>
        {outOfStock ? 'Out of stock' : `${available} in stock`}
      </p>
    </div>
  );
};
