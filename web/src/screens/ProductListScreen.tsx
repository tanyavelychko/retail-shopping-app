import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProducts } from '../api/client';
import { Spinner } from '../components/Spinner';
import { formatPrice } from '../utils/format';
import type { Product } from '../types';

const ProductItem = ({ item }: { item: Product }) => {
  const available = item.stock - item.reservedStock;
  const outOfStock = available <= 0;

  return (
    <Link
      to={`/products/${item.id}`}
      className="block rounded-lg bg-white px-4 py-3 shadow-sm transition hover:shadow-md"
    >
      <div className="mb-1 flex items-center justify-between">
        <span className="mr-2 flex-1 text-base font-semibold">{item.name}</span>
        <span className="text-base font-bold">{formatPrice(item.price)}</span>
      </div>
      <span className={`text-[13px] ${outOfStock ? 'text-danger' : 'text-discount'}`}>
        {outOfStock ? 'Out of stock' : `${available} in stock`}
      </span>
    </Link>
  );
};

export const ProductListScreen = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setProducts(await getProducts());
    } catch {
      setError('Failed to load products. Is the BFF running?');
    } finally {
      setLoading(false);
    }
  }, []);

  // Re-fetched every time the screen is shown so stock levels are current.
  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  if (loading) {
    return (
      <div className="flex justify-center p-12 text-primary">
        <Spinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center p-6">
        <p className="mb-4 text-center text-[15px] text-danger">{error}</p>
        <button
          type="button"
          onClick={fetchProducts}
          className="rounded-md bg-primary px-6 py-2.5 font-semibold text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-2.5 p-4">
      {products.map((item) => (
        <li key={item.id}>
          <ProductItem item={item} />
        </li>
      ))}
    </ul>
  );
};
