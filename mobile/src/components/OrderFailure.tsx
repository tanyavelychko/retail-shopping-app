import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { CheckoutError } from '../types';

interface Props {
  error: CheckoutError;
  onBack: () => void;
}

export const OrderFailure = ({ error, onBack }: Props): React.JSX.Element => (
  <ScrollView contentContainerStyle={styles.container}>
    <Text style={styles.title}>Checkout failed</Text>
    <Text style={styles.reason}>{error.reason}</Text>

    {error.insufficientItems.length > 0 && (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Unavailable items</Text>
        {error.insufficientItems.map((item) => (
          <View key={item.productId} style={styles.itemRow}>
            <Text style={styles.itemName}>{item.name}</Text>
            <Text style={styles.itemStock}>
              Requested {item.requested}, only {item.available} available
            </Text>
          </View>
        ))}
      </View>
    )}

    <Text style={styles.hint}>Your cart has been cleared. Please start a new cart.</Text>

    <TouchableOpacity style={styles.button} onPress={onBack}>
      <Text style={styles.buttonText}>Back to products</Text>
    </TouchableOpacity>
  </ScrollView>
);

const styles = StyleSheet.create({
  container: {
    padding: 24,
    gap: 12,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#e53935',
  },
  reason: {
    fontSize: 15,
    color: '#555',
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    gap: 12,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  itemRow: {
    gap: 2,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '600',
  },
  itemStock: {
    fontSize: 13,
    color: '#e53935',
  },
  hint: {
    fontSize: 13,
    color: '#888',
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#1976d2',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
