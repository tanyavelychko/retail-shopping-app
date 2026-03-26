import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface Props {
  value: number;
  max: number;
  min?: number;
  onChange: (value: number) => void;
}

export const QuantityPicker = ({ value, max, min = 1, onChange }: Props): React.JSX.Element => (
  <View style={styles.row}>
    <TouchableOpacity
      style={[styles.button, value <= min && styles.buttonDisabled]}
      onPress={() => onChange(value - 1)}
      disabled={value <= min}
    >
      <Text style={styles.buttonText}>−</Text>
    </TouchableOpacity>

    <Text style={styles.value}>{value}</Text>

    <TouchableOpacity
      style={[styles.button, value >= max && styles.buttonDisabled]}
      onPress={() => onChange(value + 1)}
      disabled={value >= max}
    >
      <Text style={styles.buttonText}>+</Text>
    </TouchableOpacity>
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  button: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1976d2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 22,
  },
  value: {
    fontSize: 20,
    fontWeight: '700',
    minWidth: 32,
    textAlign: 'center',
  },
});
