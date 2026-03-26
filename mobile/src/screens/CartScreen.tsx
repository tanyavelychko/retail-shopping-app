import React, { useEffect, useState, useCallback } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ListRenderItemInfo,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { checkout } from '../api/client';
import { useCart } from '../context/CartContext';
import { CartItemRow } from '../components/CartItemRow';
import { CartSummary } from '../components/CartSummary';
import type { CartLineItem, RootStackParamList, CheckoutError } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Cart'>;

export const CartScreen = ({ navigation }: Props): React.JSX.Element => {
  const { state, refreshCart, updateCartItem, removeFromCart, clearCart } = useCart();
  const { cartId, cart, error } = state;

  const [initialLoading, setInitialLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (cartId) await refreshCart(cartId);
      setInitialLoading(false);
    };
    load();
  }, []);

  const handleQuantityChange = useCallback(
    (productId: string, quantity: number) => {
      updateCartItem(productId, quantity);
    },
    [updateCartItem],
  );

  const handleRemove = useCallback(
    (productId: string) => {
      removeFromCart(productId);
    },
    [removeFromCart],
  );

  const handleCheckout = async () => {
    if (!cartId) return;
    setCheckingOut(true);
    try {
      const order = await checkout(cartId);
      clearCart();
      navigation.replace('CheckoutResult', { order });
    } catch (err: unknown) {
      const data = (err as { response?: { data?: unknown } })?.response?.data;
      clearCart();
      navigation.replace('CheckoutResult', { error: data as CheckoutError });
    } finally {
      setCheckingOut(false);
    }
  };

  const renderItem = ({ item }: ListRenderItemInfo<CartLineItem>) => (
    <CartItemRow
      item={item}
      onQuantityChange={(quantity) => handleQuantityChange(item.productId, quantity)}
      onRemove={() => handleRemove(item.productId)}
    />
  );

  if (initialLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyText}>Your cart is empty.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {error && <Text style={styles.errorBanner}>{error}</Text>}
      <FlatList
        data={cart.items}
        keyExtractor={(item) => item.productId}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListFooterComponent={
          <CartSummary
            subtotalInPence={cart.subtotalInPence}
            discountsApplied={cart.discountsApplied}
            totalInPence={cart.totalInPence}
            onCheckout={handleCheckout}
            checkingOut={checkingOut}
          />
        }
        ListFooterComponentStyle={styles.footer}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    padding: 16,
  },
  separator: {
    height: 10,
  },
  footer: {
    marginTop: 16,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyText: {
    fontSize: 16,
    color: '#888',
  },
  errorBanner: {
    backgroundColor: '#ffebee',
    color: '#e53935',
    padding: 12,
    fontSize: 14,
    textAlign: 'center',
  },
});
