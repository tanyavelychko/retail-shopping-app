import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { QuantityPicker } from './QuantityPicker';
import { formatPrice } from '../utils/format';
import type { CartLineItem } from '../types';

interface Props {
  item: CartLineItem;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
}

export const CartItemRow = ({ item, onQuantityChange, onRemove }: Props): React.JSX.Element => {
  const unavailable = item.availableStock < item.quantity;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.name}>{item.name}</Text>
        <TouchableOpacity onPress={onRemove} hitSlop={8}>
          <Text style={styles.remove}>✕</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.footer}>
        <QuantityPicker
          value={item.quantity}
          max={item.availableStock}
          onChange={onQuantityChange}
        />
        <Text style={styles.lineTotal}>{formatPrice(item.lineTotalInPence)}</Text>
      </View>
      <Text style={styles.unitPrice}>{formatPrice(item.unitPriceInPence)} each</Text>
      {unavailable && (
        <Text style={styles.stockWarning}>
          {item.availableStock === 0 ? 'Out of stock' : `Only ${item.availableStock} available`}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    gap: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
  },
  remove: {
    fontSize: 16,
    color: '#999',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lineTotal: {
    fontSize: 16,
    fontWeight: '700',
  },
  unitPrice: {
    fontSize: 12,
    color: '#888',
  },
  stockWarning: {
    fontSize: 12,
    color: '#e53935',
    fontWeight: '600',
  },
});
