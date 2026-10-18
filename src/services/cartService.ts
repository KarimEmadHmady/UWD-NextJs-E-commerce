// src/services/cartService.ts
import { apiFetch } from '@/lib/api';
import type { CartResponse, AddToCartRequest } from '@/types/cart';

// حفظ واسترجاع الـ cart token والـ auth token
export const getCartToken = () => (typeof window !== 'undefined' ? localStorage.getItem('cart_token') || '' : '');
export const saveCartToken = (token: string) => {
  if (token && typeof window !== 'undefined') localStorage.setItem('cart_token', token);
};

export const getCartApiUrl = (endpoint: string) => {
  const cleanEndpoint = endpoint.replace(/^\/+/, '');
  if (typeof window !== 'undefined') {
    return `/api/proxy/${cleanEndpoint}`;
  }
  const base = (process.env.NEXT_PUBLIC_API_URL || 'https://backend.roxy-shawerma.com/wp-json/api/v1').replace(/\/+$/, '');
  return `${base}/${cleanEndpoint}`;
};

export const cartHeaders = (): Record<string, string> => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const cartToken = localStorage.getItem('cart_token');
    if (cartToken) {
      headers['Cart-Token'] = cartToken;
      headers['X-Cart-Token'] = cartToken;
    }
  }
  return headers;
};

export async function addToCartApi(request: AddToCartRequest): Promise<CartResponse> {
  const body: any = {
    product_id: Number(request.product_id),
    quantity: request.quantity || 1,
  };
  if (request.variation_id) {
    body.variation_id = Number(request.variation_id);
  }

  const url = getCartApiUrl('cart/add');
  console.log('📤 Sending add to cart request to:', url, body);

  try {
    const response = await apiFetch(url, {
      method: 'POST',
      headers: cartHeaders(),
      body: JSON.stringify(body),
      credentials: 'include',
      useAuthToken: true,
    });
    console.log('📥 Add to cart response:', response);
    if (response?.data?.cart_token) saveCartToken(response.data.cart_token);
    return response;
  } catch (error: any) {
    console.log('❌ Add to cart failed, retrying...');
    console.log('❌ Error:', error);
    const response = await apiFetch(url, {
      method: 'POST',
      headers: cartHeaders(),
      body: JSON.stringify(body),
      credentials: 'include',
      useAuthToken: true,
    });
    console.log('📥 Retry add to cart response:', response);
    if (response?.data?.cart_token) saveCartToken(response.data.cart_token);
    return response;
  }
}

export async function getCartItemsApi(): Promise<CartResponse> {
  const url = getCartApiUrl('cart');
  try {
    const response = await apiFetch(url, {
      headers: cartHeaders(),
      credentials: 'include',
      useAuthToken: true,
    });
    console.log('📦 Cart items response from:', url, response);
    if (response?.data?.cart_token) saveCartToken(response.data.cart_token);
    return response;
  } catch (error: any) {
    if (error.message && error.message.includes('cart_item_key or product_id required')) {
      console.warn('Server cart has invalid items, attempting to clear cart');
      try {
        await clearCartApi();
      } catch (clearError) {
        console.error('Failed to clear invalid cart:', clearError);
      }
      return {
        success: true,
        message: 'Cart cleared due to invalid items',
        data: {
          summary: {
            items_count: 0,
            subtotal: 0,
            discount_total: 0,
            tax_total: 0,
            shipping_total: 0,
            total: 0,
            currency: 'EGP',
          },
          items: [],
        },
      };
    }
    throw error;
  }
}

export async function updateCartItemApi(
  cart_item_key: string,
  quantity: number,
  product_id?: number,
  variation_id?: number
): Promise<CartResponse> {
  const body: any = { cart_item_key, quantity };
  if (product_id) body.product_id = product_id;
  if (variation_id) body.variation_id = variation_id;

  const url = getCartApiUrl('cart/update');
  console.log('📤 Sending update request to:', url, body);
  const response = await apiFetch(url, {
    method: 'PUT',
    headers: cartHeaders(),
    body: JSON.stringify(body),
    credentials: 'include',
    useAuthToken: true,
  });
  console.log('📥 Update response:', response);
  if (response?.data?.cart_token) saveCartToken(response.data.cart_token);
  return response;
}

export async function removeFromCartApi(key: string): Promise<CartResponse> {
  const url = getCartApiUrl('cart/remove');
  const response = await apiFetch(url, {
    method: 'DELETE',
    headers: cartHeaders(),
    body: JSON.stringify({ cart_item_key: key }),
    credentials: 'include',
    useAuthToken: true,
  });
  if (response?.data?.cart_token) saveCartToken(response.data.cart_token);
  return response;
}

export async function clearCartApi(): Promise<CartResponse> {
  const url = getCartApiUrl('cart/clear');
  const response = await apiFetch(url, {
    method: 'POST',
    headers: cartHeaders(),
    credentials: 'include',
    useAuthToken: true,
  });
  return response;
}

/**
 * Ensures items from the client are present in the server cart
 */
export async function syncItemsToCartApi(items: any[]): Promise<void> {
  for (const item of items) {
    const productId = item.product_id || item.id;
    if (productId) {
      try {
        await addToCartApi({
          product_id: Number(productId),
          quantity: item.quantity || 1,
          variation_id: item.variation_id,
        });
      } catch (e) {
        console.warn(`Failed to add item ${productId} during sync:`, e);
      }
    }
  }
}