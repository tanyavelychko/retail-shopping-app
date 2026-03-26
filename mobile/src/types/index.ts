// ---- Products ----

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number; // pence
  stock: number;
  reservedStock: number;
}

// ---- Discounts ----

export type DiscountType = 'PERCENTAGE_OFF_PRODUCT' | 'BUY_N_GET_ONE_FREE' | 'CART_THRESHOLD';

export interface Discount {
  id: string;
  name: string;
  description: string;
  type: DiscountType;
  active: boolean;
}

// ---- Cart ----

export interface CartLineItem {
  productId: string;
  name: string;
  quantity: number;
  unitPriceInPence: number;
  lineTotalInPence: number;
  availableStock: number;
}

export interface AppliedDiscount {
  discountId: string;
  name: string;
  savingInPence: number;
}

export interface CartResponse {
  cartId: string;
  items: CartLineItem[];
  subtotalInPence: number;
  discountsApplied: AppliedDiscount[];
  totalInPence: number;
}

// ---- Checkout ----

export interface OrderSummary {
  orderId: string;
  items: CartLineItem[];
  subtotalInPence: number;
  discountsApplied: AppliedDiscount[];
  totalInPence: number;
  placedAt: string;
}

export interface CheckoutError {
  reason: string;
  insufficientItems: Array<{
    productId: string;
    name: string;
    requested: number;
    available: number;
  }>;
}

// ---- Navigation ----

export type RootStackParamList = {
  ProductList: undefined;
  ProductDetail: { productId: string };
  Cart: undefined;
  CheckoutResult: { order: OrderSummary } | { error: CheckoutError };
};
