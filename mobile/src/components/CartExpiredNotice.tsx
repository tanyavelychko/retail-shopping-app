import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useCart } from '../context/CartContext';

export const CartExpiredNotice = (): React.JSX.Element | null => {
  const { state, dismissExpired } = useCart();

  if (!state.cartExpired) return null;

  return (
    <View style={styles.container} accessibilityRole="alert">
      <Text style={styles.text}>
        Your cart expired after 2 minutes of inactivity and its items were released.
      </Text>
      <TouchableOpacity onPress={dismissExpired} hitSlop={8}>
        <Text style={styles.dismiss}>Dismiss</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff8e1',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  text: {
    flex: 1,
    color: '#f57f17',
    fontSize: 14,
  },
  dismiss: {
    color: '#f57f17',
    fontSize: 14,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
});
