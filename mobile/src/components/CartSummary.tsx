import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { formatPrice } from '../utils/format';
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
}: Props): React.JSX.Element => (
  <View style={styles.container}>
    <View style={styles.row}>
      <Text style={styles.label}>Subtotal</Text>
      <Text style={styles.value}>{formatPrice(subtotalInPence)}</Text>
    </View>

    {discountsApplied.map((d) => (
      <View key={d.discountId} style={styles.row}>
        <Text style={styles.discountLabel}>{d.name}</Text>
        <Text style={styles.discountValue}>−{formatPrice(d.savingInPence)}</Text>
      </View>
    ))}

    <View style={styles.divider} />

    <View style={styles.row}>
      <Text style={styles.totalLabel}>Total</Text>
      <Text style={styles.totalValue}>{formatPrice(totalInPence)}</Text>
    </View>

    <TouchableOpacity
      style={[styles.checkoutButton, (checkingOut || checkoutDisabled) && styles.checkoutButtonDisabled]}
      onPress={onCheckout}
      disabled={checkingOut || checkoutDisabled}
    >
      {checkingOut ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Text style={styles.checkoutButtonText}>Checkout</Text>
      )}
    </TouchableOpacity>
  </View>
);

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
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 15,
    color: '#555',
  },
  value: {
    fontSize: 15,
    color: '#555',
  },
  discountLabel: {
    fontSize: 14,
    color: '#4caf50',
    flex: 1,
    marginRight: 8,
  },
  discountValue: {
    fontSize: 14,
    color: '#4caf50',
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#eee',
  },
  totalLabel: {
    fontSize: 17,
    fontWeight: '700',
  },
  totalValue: {
    fontSize: 17,
    fontWeight: '700',
  },
  checkoutButton: {
    backgroundColor: '#1976d2',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  checkoutButtonDisabled: {
    backgroundColor: '#90caf9',
  },
  checkoutButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
