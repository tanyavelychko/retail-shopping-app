import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getProduct } from '../api/client';
import { useCart } from '../context/CartContext';
import { ProductInfo } from '../components/ProductInfo';
import { AddToCartSection } from '../components/AddToCartSection';
import { Spinner } from '../components/Spinner';
import type { Product } from '../types';

export const ProductDetailScreen = () => {
  const { productId = '' } = useParams<{ productId: string }>();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { addToCart } = useCart();

  const fetchProduct = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setProduct(await getProduct(productId));
    } catch {
      setError('Failed to load product.');
    } finally {
      setLoading(false);
    }
  }, [productId]);

  const handleAddToCart = useCallback(
    async (quantity: number) => {
      await addToCart(productId, quantity);
      setProduct((prev) =>
        prev ? { ...prev, reservedStock: prev.reservedStock + quantity } : prev,
      );
    },
    [addToCart, productId],
  );

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  if (loading) {
    return (
      <div className="flex justify-center p-12 text-primary">
        <Spinner />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="flex flex-col items-center p-6">
        <p className="mb-4 text-center text-[15px] text-danger">{error ?? 'Product not found.'}</p>
        <button
          type="button"
          onClick={fetchProduct}
          className="rounded-md bg-primary px-6 py-2.5 font-semibold text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  const available = product.stock - product.reservedStock;

  return (
    <div className="p-4">
      <ProductInfo product={product} />
      {available > 0 && <AddToCartSection available={available} onAdd={handleAddToCart} />}
    </div>
  );
};
