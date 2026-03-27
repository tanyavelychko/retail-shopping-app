import { AppliedDiscount } from '../discounts/discount.entity';

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface Cart {
  id: string;
  items: CartItem[];
  lastActivityAt: Date;
  reservationsActive: boolean;
}

export interface OrderSummary {
  orderId: string;
  items: Array<{
    productId: string;
    name: string;
    quantity: number;
    unitPriceInPence: number;
    lineTotalInPence: number;
  }>;
  subtotalInPence: number;
  discountsApplied: AppliedDiscount[];
  totalInPence: number;
  placedAt: string;
}

export interface CheckoutFailure {
  reason: string;
  insufficientItems: Array<{
    productId: string;
    name: string;
    requested: number;
    available: number;
  }>;
}
