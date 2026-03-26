import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { QuantityPicker } from './QuantityPicker';

interface Props {
  available: number;
  onAdd: (quantity: number) => Promise<void>;
}

export const AddToCartSection = ({ available, onAdd }: Props): React.JSX.Element => {
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const handleAdd = async () => {
    setAdding(true);
    try {
      await onAdd(quantity);
      setAddedFeedback(true);
      setTimeout(() => setAddedFeedback(false), 2000);
    } finally {
      setAdding(false);
    }
  };

  return (
    <View style={styles.container}>
      <QuantityPicker value={quantity} max={available} onChange={setQuantity} />
      <TouchableOpacity
        style={[styles.button, adding && styles.buttonDisabled]}
        onPress={handleAdd}
        disabled={adding}
      >
        {adding ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>
            {addedFeedback ? '✓ Added to cart' : 'Add to cart'}
          </Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  button: {
    backgroundColor: '#1976d2',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#90caf9',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
