import React from 'react';
import { render, waitFor, fireEvent } from '@testing-library/react-native';
import { ProductListScreen } from '../screens/ProductListScreen';
import * as api from '../api/client';
import { CartProvider } from '../context/CartContext';

jest.mock('@react-navigation/native', () => {
  const React = require('react');
  return {
    ...jest.requireActual('@react-navigation/native'),
    // Replace useFocusEffect with useEffect so tests don't need NavigationContainer
    useFocusEffect: (cb: () => void) => React.useEffect(cb, []),
  };
});

jest.mock('../api/client');

const mockNavigate = jest.fn();
const mockSetOptions = jest.fn();
const navigation = { navigate: mockNavigate, setOptions: mockSetOptions } as any;

const renderScreen = () =>
  render(
    <CartProvider>
      <ProductListScreen navigation={navigation} route={{} as any} />
    </CartProvider>,
  );

const mockProducts = [
  { id: 'prod-1', name: 'iPhone Case', description: '', price: 1299, stock: 10, reservedStock: 0 },
  { id: 'prod-2', name: 'USB Cable', description: '', price: 849, stock: 0, reservedStock: 0 },
];

describe('ProductListScreen', () => {
  beforeEach(() => jest.clearAllMocks());

  it('shows a loading indicator while fetching', () => {
    (api.getProducts as jest.Mock).mockReturnValue(new Promise(() => {}));
    const { getByTestId } = renderScreen();
    expect(getByTestId('activity-indicator') ?? getByTestId).toBeTruthy();
  });

  it('renders products after successful fetch', async () => {
    (api.getProducts as jest.Mock).mockResolvedValue(mockProducts);
    const { getByText } = renderScreen();
    await waitFor(() => expect(getByText('iPhone Case')).toBeTruthy());
    expect(getByText('£12.99')).toBeTruthy();
    expect(getByText('10 in stock')).toBeTruthy();
  });

  it('shows out of stock label when stock is zero', async () => {
    (api.getProducts as jest.Mock).mockResolvedValue(mockProducts);
    const { getByText } = renderScreen();
    await waitFor(() => expect(getByText('Out of stock')).toBeTruthy());
  });

  it('shows error message on fetch failure', async () => {
    (api.getProducts as jest.Mock).mockRejectedValue(new Error('Network Error'));
    const { getByText } = renderScreen();
    await waitFor(() =>
      expect(getByText('Failed to load products. Is the BFF running?')).toBeTruthy(),
    );
  });

  it('navigates to ProductDetail on product press', async () => {
    (api.getProducts as jest.Mock).mockResolvedValue(mockProducts);
    const { getByText } = renderScreen();
    await waitFor(() => getByText('iPhone Case'));
    fireEvent.press(getByText('iPhone Case'));
    expect(mockNavigate).toHaveBeenCalledWith('ProductDetail', { productId: 'prod-1' });
  });

  it('retries fetch when Retry is pressed', async () => {
    (api.getProducts as jest.Mock).mockRejectedValue(new Error('fail'));
    const { getByText } = renderScreen();
    await waitFor(() => getByText('Retry'));
    (api.getProducts as jest.Mock).mockResolvedValue(mockProducts);
    fireEvent.press(getByText('Retry'));
    await waitFor(() => expect(getByText('iPhone Case')).toBeTruthy());
  });
});
