// src/services/cartService.ts
import { apiFetch } from '@/lib/api';
import type { CartResponse, AddToCartRequest } from '@/types/cart';

// حفظ الـ cart token عشان نبعته مع كل request
const getCartToken = () => localStorage.getItem('cart_token') || '';
const saveCartToken = (token: string) => {
  if (token) localStorage.setItem('cart_token', token);
};

const cartHeaders = () => ({
  'Content-Type': 'application/json',
});

export async function addToCartApi(request: AddToCartRequest): Promise<CartResponse> {
  // Remove variation_id if undefined
  const body: any = {
    product_id: request.product_id,
    quantity: request.quantity,
  };
  if (request.variation_id) {
    body.variation_id = request.variation_id;
  }

  console.log('📤 Sending add to cart request:', body);
  try {
    const response = await apiFetch(`${process.env.NEXT_PUBLIC_API_URL}/cart/add`, {
      method: 'POST',
      headers: cartHeaders(),
      body: JSON.stringify(body),
      credentials: "include",
    });
    console.log('📥 Add to cart response:', response);
    if (response.data?.cart_token) saveCartToken(response.data.cart_token);
    return response;
  } catch (error: any) {
    // If add fails, clear the cart token and retry once
    console.log('❌ Add to cart failed, clearing token and retrying...');
    console.log('❌ Error:', error);
    localStorage.removeItem('cart_token');
    const response = await apiFetch(`${process.env.NEXT_PUBLIC_API_URL}/cart/add`, {
      method: 'POST',
      headers: cartHeaders(),
      body: JSON.stringify(body),
      credentials: "include",
    });
    console.log('📥 Retry add to cart response:', response);
    if (response.data?.cart_token) saveCartToken(response.data.cart_token);
    return response;
  }
}

export async function getCartItemsApi(): Promise<CartResponse> {
  try {
    const response = await apiFetch(`${process.env.NEXT_PUBLIC_API_URL}/cart`, {
      headers: cartHeaders(),
      credentials: "include",
    });
    console.log('📦 Cart items response:', response);
    if (response.data?.cart_token) saveCartToken(response.data.cart_token);
    return response;
  } catch (error: any) {
    // If server returns error about invalid cart items, clear the cart
    if (error.message && error.message.includes('cart_item_key or product_id required')) {
      console.warn('Server cart has invalid items, attempting to clear cart');
      try {
        await clearCartApi();
      } catch (clearError) {
        console.error('Failed to clear invalid cart:', clearError);
      }
      // Return empty cart response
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

  console.log('📤 Sending update request:', body);
  const response = await apiFetch(`${process.env.NEXT_PUBLIC_API_URL}/cart/update`, {
    method: 'PUT',
    headers: cartHeaders(),
    body: JSON.stringify(body),
    credentials: "include",
  });
  console.log('📥 Update response:', response);
  return response;
}

export async function removeFromCartApi(key: string): Promise<CartResponse> {
  const response = await apiFetch(`${process.env.NEXT_PUBLIC_API_URL}/cart/remove`, {
    method: 'DELETE',
    headers: cartHeaders(),
    body: JSON.stringify({ cart_item_key: key }),
  });
  return response;
}

export async function clearCartApi(): Promise<CartResponse> {
  const response = await apiFetch(`${process.env.NEXT_PUBLIC_API_URL}/cart/clear`, {
    method: 'POST',
    headers: cartHeaders(),
  });
  return response;
}