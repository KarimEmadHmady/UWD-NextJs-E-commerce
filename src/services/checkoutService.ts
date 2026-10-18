// src/services/checkoutService.ts
import { apiFetch } from '@/lib/api';
import type { CheckoutRequest, CheckoutResponse } from '@/types/checkout';
import { validateCheckoutForm } from '@/lib/validation/checkoutValidation';

const checkoutHeaders = () => ({
  'Content-Type': 'application/json',
});

/**
 * Creates an order via the checkout API
 * @param request - Checkout request containing payment method and addresses
 * @returns Checkout response with order details
 * @throws Error if validation fails or API call fails
 */
export async function createOrderApi(request: CheckoutRequest): Promise<CheckoutResponse> {
  // Defense in depth: validate before sending to server
  const validation = validateCheckoutForm({
    billing: request.billing,
    shipping: request.shipping,
    sameAsBilling: false, // We're sending both addresses explicitly
    payment_method: request.payment_method,
  });

  if (!validation.isValid) {
    const allErrors = { ...validation.errors.billing, ...validation.errors.shipping };
    const errorMessages = Object.values(allErrors).join(', ');
    console.error('❌ Checkout validation failed:', allErrors);
    throw new Error(`Validation failed: ${errorMessages}`);
  }

  console.log('📤 Sending checkout request:', request);
  
  try {
    const response = await apiFetch(`${process.env.NEXT_PUBLIC_API_URL}/wp-json/api/v1/checkout`, {
      method: 'POST',
      headers: checkoutHeaders(),
      body: JSON.stringify(request),
      credentials: 'include',
    });
    
    console.log('📥 Checkout response:', response);
    return response;
  } catch (error: any) {
    console.error('❌ Checkout API error:', error);
    throw error;
  }
}
