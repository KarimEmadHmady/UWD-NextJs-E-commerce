// src/services/checkoutService.ts
import type { CheckoutPayload, CheckoutResponse } from '@/types/checkout';

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '');

/**
 * Process checkout and create order via WooCommerce REST API
 * Supports fulfillment_type: 'delivery' | 'din_in' | 'pickup'
 * 
 * @param payload - Checkout payload based on fulfillment type
 * @param token - Bearer auth token for the user
 * @returns Checkout response with order details
 */
export async function processCheckout(
  payload: CheckoutPayload,
  token?: string
): Promise<CheckoutResponse> {
  const authToken = token || (typeof window !== 'undefined' ? localStorage.getItem('token') || '' : '');

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  if (typeof window !== 'undefined') {
    const cartToken = localStorage.getItem('cart_token');
    if (cartToken) {
      headers['Cart-Token'] = cartToken;
      headers['X-Cart-Token'] = cartToken;
    }
  }

  const url = typeof window !== 'undefined' ? '/api/proxy/checkout' : `${API_BASE}/checkout`;
  console.log('📤 Sending checkout request to:', url, payload);

  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
    credentials: 'include',
  });

  const data = await res.json().catch(() => ({}));
  console.log('📥 Checkout response:', { status: res.status, ok: res.ok, data });

  if (!res.ok || data.success === false) {
    const message = data.message || `Checkout failed (${res.status})`;
    console.error('❌ Checkout API error:', message, data);
    throw new Error(message);
  }

  return data;
}

/**
 * Alias for backward compatibility
 */
export async function createOrderApi(
  request: any,
  token?: string
): Promise<CheckoutResponse> {
  return processCheckout(request, token);
}
