import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { formatPrice } from '../utils/format';
import type { Product } from '../types';

interface Props {
  product: Product;
}

export const ProductInfo = ({ product }: Props): React.JSX.Element => {
  console.log(product.stock, product.reservedStock);
  const available = product.stock - product.reservedStock;
  const outOfStock = available <= 0;

  return (
    <View style={styles.card}>
      <Text style={styles.name}>{product.name}</Text>
      <Text style={styles.price}>{formatPrice(product.price)}</Text>
      <Text style={styles.description}>{product.description}</Text>
      <Text style={[styles.stock, outOfStock && styles.stockOut]}>
        {outOfStock ? 'Out of stock' : `${available} in stock`}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    marginBottom: 16,
  },
  name: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  price: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    color: '#555',
    lineHeight: 22,
    marginBottom: 12,
  },
  stock: {
    fontSize: 14,
    color: '#4caf50',
    fontWeight: '600',
  },
  stockOut: {
    color: '#e53935',
  },
});
