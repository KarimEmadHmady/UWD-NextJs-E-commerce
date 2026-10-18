// src/types/order.d.ts
import type { CartItem } from './cart';

export interface Order {
  id: number | string;
  order_id?: number | string;
  order_number?: string;
  order_key?: string;
  currency?: string;
  userId?: number | string;
  items: CartItem[];
  items_count?: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | string;
  shippingAddress?: string;
  address?: string;
  subtotal: number;
  shipping: number;
  tax: number;
  discount?: number;
  total: number;
  createdAt?: string;
  created_at?: string;
  updatedAt?: string;
  updated_at?: string;
  paymentMethod?: string;
  payment_method?: string;
  payment_method_title?: string;
  shippingMethod?: string;
  is_paid?: boolean;
  // Loyalty info captured at order time
  redeemedRewards?: Array<{
    id: string;
    name: string;
    type: 'discount' | 'freeShipping' | 'product';
    value?: number;
    isPercent?: boolean;
    image?: string;
    productId?: number;
    redeemedAt?: string;
  }>;
} 