export type DiscountType = 'PERCENTAGE_OFF_PRODUCT' | 'BUY_N_GET_ONE_FREE' | 'CART_THRESHOLD';

export interface Discount {
  id: string;
  name: string;
  description: string;
  type: DiscountType;
  active: boolean;
  // PERCENTAGE_OFF_PRODUCT: productId + percentageOff
  productId?: string;
  percentageOff?: number;
  // BUY_N_GET_ONE_FREE: productId + buyQuantity
  buyQuantity?: number;
  // CART_THRESHOLD: minimumCartTotal + percentageOff
  minimumCartTotal?: number;
}

export interface AppliedDiscount {
  discountId: string;
  name: string;
  savingInPence: number;
}
