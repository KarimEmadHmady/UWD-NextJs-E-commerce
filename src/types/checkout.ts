// src/types/checkout.ts

/**
 * Payment method types available in the system
 */
export type PaymentMethod = 'cod' | 'cash' | 'card' | 'payment_in_store' | 'Payment in store';

/**
 * Address shape for billing and shipping
 * Required fields: first_name, last_name, phone, address_1, city, country
 * Optional fields: company, email, address_2, state, postcode
 */
export interface CheckoutAddress {
  first_name: string;
  last_name: string;
  phone: string;
  address_1: string;
  city: string;
  country: string;
  company?: string;
  email?: string;
  address_2?: string;
  state?: string;
  postcode?: string;
}

/**
 * Customer information from order response
 */
export interface CheckoutCustomer {
  id: number;
  email: string;
  name: string;
}

/**
 * Order item from checkout response
 */
export interface CheckoutOrderItem {
  product_id: number;
  name: string;
  quantity: number;
  total: string;
}

/**
 * Address information from order response
 */
export interface CheckoutOrderAddress {
  first_name: string;
  last_name: string;
  company: string;
  address_1: string;
  address_2: string;
  city: string;
  state: string;
  postcode: string;
  country: string;
  email: string;
  phone: string;
}

/**
 * Order information from checkout response
 */
export interface CheckoutOrder {
  id: number;
  order_key: string;
  status: string;
  currency: string;
  total: string;
  subtotal: number;
  discount: string;
  shipping: string;
  tax: string;
  payment_method: string;
  payment_url?: string;
  customer: CheckoutCustomer;
  billing_address: CheckoutOrderAddress;
  shipping_address: CheckoutOrderAddress;
  items: CheckoutOrderItem[];
  fulfillment_type?: string;
  address_id?: number | string;
  branch_id?: number | string;
  region_id?: number | string;
  reservation_date?: string;
  reservation_time?: string;
  used_loyalty_points: string;
  created_at: string;
}

/**
 * Payment information from checkout response
 */
export interface CheckoutPayment {
  [key: string]: any;
}

/**
 * Data wrapper in checkout response
 */
export interface CheckoutResponseData {
  order: CheckoutOrder;
  payment: CheckoutPayment | null;
}

/**
 * Complete checkout API response
 */
export interface CheckoutResponse {
  success: boolean;
  message: string;
  data: CheckoutResponseData;
}

/**
 * Fulfillment types for checkout
 */
export type FulfillmentType = 'delivery' | 'din_in' | 'pickup';

export interface DeliveryCheckoutPayload {
  fulfillment_type: 'delivery';
  address_id: number;
  payment_method: string;
}

export interface DineInCheckoutPayload {
  fulfillment_type: 'din_in';
  region_id: number;
  branch_id: number;
  reservation_date: string;
  reservation_time: string;
  payment_method: string;
}

export interface PickupCheckoutPayload {
  fulfillment_type: 'pickup';
  region_id: number;
  branch_id: number;
  reservation_date: string;
  reservation_time: string;
  payment_method: string;
}

export type CheckoutPayload = DeliveryCheckoutPayload | DineInCheckoutPayload | PickupCheckoutPayload;

/**
 * Legacy checkout request payload (for backward compatibility)
 */
export interface CheckoutRequest {
  payment_method: PaymentMethod;
  billing?: CheckoutAddress;
  shipping?: CheckoutAddress;
}
