import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { OrderSuccess } from '../components/OrderSuccess';
import { OrderFailure } from '../components/OrderFailure';
import type { CheckoutResultState } from '../types';

export const CheckoutResultScreen = () => {
  const navigate = useNavigate();
  const result = useLocation().state as CheckoutResultState | null;

  // The result only exists in navigation state, so a reload/deep link has nothing to show.
  if (!result) return <Navigate to="/" replace />;

  const goToProducts = () => navigate('/');

  if ('order' in result) {
    return <OrderSuccess order={result.order} onContinue={goToProducts} />;
  }

  return <OrderFailure error={result.error} onBack={goToProducts} />;
};
