export interface CartItemProductPricing {
  currency: { code: string; symbol: string };
  base: number;
  final: number;
  discount: { amount: number; percent: number; has_discount: boolean };
  tax: { amount: number; included: boolean };
  total: number;
  formatted?: Record<string, string>;
}

export interface CartItemProduct {
  id: number;
  type: string;
  name: string;
  sku: string;
  pricing: CartItemProductPricing;
  inventory?: { in_stock: boolean; stock_status: string; quantity: number; manage_stock: boolean };
  media: { thumbnail: string; medium?: string; full: string };
  attributes: any[];
  permalink?: string;
}

export interface CartItem {
  cart_item_key: string;
  product: CartItemProduct;
  quantity: number;
  subtotal: number;
  variation_id?: number;

  // Legacy/flat fields kept for the rest of the app (Redux store shape)
  product_id?: number;
  name?: string;
  image?: string;
  permalink?: string;
  sku?: string;
  type?: string;
  price?: number;
  attributes?: any[];
  id?: number;
  key?: string;
}

export interface CartSummary {
  items_count: number;
  subtotal: number;
  discount_total: number;
  tax_total: number;
  shipping_total: number;
  total: number;
  currency: string;
}

export interface CartResponse {
  success: boolean;
  message: string;
  data: {
    summary: CartSummary;
    items: CartItem[];
    coupons?: any[];
  };
}

export interface AddToCartRequest {
  product_id: number;
  quantity: number;
  variation_id?: number;
}