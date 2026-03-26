import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { CartProvider } from './src/context/CartContext';
import { ProductListScreen } from './src/screens/ProductListScreen';
import type { RootStackParamList } from './src/types';
import { Text, View } from 'react-native';

const Stack = createNativeStackNavigator<RootStackParamList>();

const PlaceholderScreen = ({ route }: { route: { name: string } }): React.JSX.Element => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
    <Text style={{ fontSize: 18, color: '#888' }}>{route.name} — coming soon</Text>
  </View>
);

const App = (): React.JSX.Element => (
  <CartProvider>
    <NavigationContainer>
      <StatusBar style="auto" />
      <Stack.Navigator screenOptions={{ headerTitleStyle: { fontWeight: '700' } }}>
        <Stack.Screen
          name="ProductList"
          component={ProductListScreen}
          options={{ title: 'Products' }}
        />
        <Stack.Screen
          name="ProductDetail"
          component={PlaceholderScreen}
          options={{ title: 'Product' }}
        />
        <Stack.Screen
          name="Cart"
          component={PlaceholderScreen}
          options={{ title: 'Cart' }}
        />
        <Stack.Screen
          name="CheckoutResult"
          component={PlaceholderScreen}
          options={{ title: 'Order' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  </CartProvider>
);

export default App;
