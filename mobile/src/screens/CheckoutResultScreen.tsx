import React from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { OrderSuccess } from '../components/OrderSuccess';
import { OrderFailure } from '../components/OrderFailure';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'CheckoutResult'>;

export const CheckoutResultScreen = ({ route, navigation }: Props): React.JSX.Element => {
  const goToProducts = () => navigation.popToTop();

  if ('order' in route.params) {
    return <OrderSuccess order={route.params.order} onContinue={goToProducts} />;
  }

  return <OrderFailure error={route.params.error} onBack={goToProducts} />;
};
