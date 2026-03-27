import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { CartProvider } from './src/context/CartContext';
import { ProductListScreen } from './src/screens/ProductListScreen';
import { ProductDetailScreen } from './src/screens/ProductDetailScreen';
import { CartScreen } from './src/screens/CartScreen';
import { CheckoutResultScreen } from './src/screens/CheckoutResultScreen';
import { CartHeaderButton } from './src/components/CartHeaderButton';
import type { RootStackParamList } from './src/types';
const Stack = createNativeStackNavigator<RootStackParamList>();

const App = (): React.JSX.Element => (
  <CartProvider>
    <NavigationContainer>
      <StatusBar style="auto" />
      <Stack.Navigator
        screenOptions={({ navigation }) => ({
          headerTitleStyle: { fontWeight: '700' },
          headerRight: () => (
            <CartHeaderButton onPress={() => navigation.navigate('Cart')} />
          ),
        })}
      >
        <Stack.Screen
          name="ProductList"
          component={ProductListScreen}
          options={{ title: 'Products' }}
        />
        <Stack.Screen
          name="ProductDetail"
          component={ProductDetailScreen}
          options={{ title: 'Product' }}
        />
        <Stack.Screen
          name="Cart"
          component={CartScreen}
          options={{ title: 'Cart' }}
        />
        <Stack.Screen
          name="CheckoutResult"
          component={CheckoutResultScreen}
          options={{ title: 'Order', headerBackVisible: false, headerRight: () => null }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  </CartProvider>
);

export default App;
