import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { formatPrice, formatDate } from '../utils/format';
import type { OrderSummary } from '../types';

interface Props {
  order: OrderSummary;
  onContinue: () => void;
}

export const OrderSuccess = ({ order, onContinue }: Props): React.JSX.Element => (
  <ScrollView contentContainerStyle={styles.container}>
    <Text style={styles.title}>Order confirmed</Text>
    <Text style={styles.orderId}>#{order.orderId.slice(0, 8).toUpperCase()}</Text>
    <Text style={styles.date}>{formatDate(order.placedAt)}</Text>

    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Items</Text>
      {order.items.map((item) => (
        <View key={item.productId} style={styles.itemRow}>
          <Text style={styles.itemName}>
            {item.name} × {item.quantity}
          </Text>
          <Text style={styles.itemTotal}>{formatPrice(item.lineTotalInPence)}</Text>
        </View>
      ))}
    </View>

    <View style={styles.section}>
      <View style={styles.summaryRow}>
        <Text style={styles.summaryLabel}>Subtotal</Text>
        <Text style={styles.summaryValue}>{formatPrice(order.subtotalInPence)}</Text>
      </View>
      {order.discountsApplied.map((d) => (
        <View key={d.discountId} style={styles.summaryRow}>
          <Text style={styles.discountLabel}>{d.name}</Text>
          <Text style={styles.discountValue}>−{formatPrice(d.savingInPence)}</Text>
        </View>
      ))}
      <View style={styles.divider} />
      <View style={styles.summaryRow}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalValue}>{formatPrice(order.totalInPence)}</Text>
      </View>
    </View>

    <TouchableOpacity style={styles.button} onPress={onContinue}>
      <Text style={styles.buttonText}>Continue shopping</Text>
    </TouchableOpacity>
  </ScrollView>
);

const styles = StyleSheet.create({
  container: {
    padding: 24,
    gap: 4,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#2e7d32',
    marginBottom: 4,
  },
  orderId: {
    fontSize: 13,
    color: '#888',
    letterSpacing: 1,
  },
  date: {
    fontSize: 13,
    color: '#888',
    marginBottom: 8,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginTop: 16,
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    gap: 10,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  itemName: {
    fontSize: 15,
    flex: 1,
    marginRight: 8,
  },
  itemTotal: {
    fontSize: 15,
    fontWeight: '600',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryLabel: {
    fontSize: 15,
    color: '#555',
  },
  summaryValue: {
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
  button: {
    backgroundColor: '#1976d2',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 24,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
