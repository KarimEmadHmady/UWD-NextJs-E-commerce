// src/lib/validation/checkoutValidation.ts
import type { CheckoutAddress } from '@/types/checkout';

/**
 * Validation errors object - maps field names to Arabic error messages
 */
export type ValidationErrors = Record<string, string>;

/**
 * Validates an address object (billing or shipping)
 * @param address - Partial address object to validate
 * @param type - 'billing' or 'shipping' for error context
 * @returns Object with field names as keys and Arabic error messages as values
 */
export function validateAddress(address: Partial<CheckoutAddress>, type: 'billing' | 'shipping'): ValidationErrors {
  const errors: ValidationErrors = {};

  // Required fields validation
  if (!address.first_name || address.first_name.trim() === '') {
    errors.first_name = 'الاسم الأول مطلوب';
  }

  if (!address.last_name || address.last_name.trim() === '') {
    errors.last_name = 'الاسم الأخير مطلوب';
  }

  if (!address.phone || address.phone.trim() === '') {
    errors.phone = 'رقم الهاتف مطلوب';
  } else {
    // Egyptian phone validation: starts with 01 and 11 digits, or +20 format
    const phoneRegex = /^(01[0125]\d{8})|(\+20[1-9]\d{9})$/;
    if (!phoneRegex.test(address.phone.trim())) {
      errors.phone = 'رقم الهاتف غير صحيح';
    }
  }

  if (!address.address_1 || address.address_1.trim() === '') {
    errors.address_1 = 'العنوان مطلوب';
  }

  if (!address.city || address.city.trim() === '') {
    errors.city = 'المدينة مطلوبة';
  }

  if (!address.country || address.country.trim() === '') {
    errors.country = 'البلد مطلوب';
  }

  // Optional email validation (if provided)
  if (address.email && address.email.trim() !== '') {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(address.email.trim())) {
      errors.email = 'البريد الإلكتروني غير صحيح';
    }
  }

  return errors;
}

/**
 * Validates the complete checkout form
 * @param data - Object containing billing, shipping, sameAsBilling flag, and payment_method
 * @returns Object with isValid flag and errors for billing and shipping
 */
export function validateCheckoutForm(data: {
  billing: Partial<CheckoutAddress>;
  shipping: Partial<CheckoutAddress>;
  sameAsBilling: boolean;
  payment_method: string;
}): { isValid: boolean; errors: { billing: ValidationErrors; shipping: ValidationErrors } } {
  const billingErrors = validateAddress(data.billing, 'billing');
  let shippingErrors: ValidationErrors = {};

  if (data.sameAsBilling) {
    // If sameAsBilling is true, shipping inherits billing validation
    shippingErrors = {};
  } else {
    // Validate shipping separately
    shippingErrors = validateAddress(data.shipping, 'shipping');
  }

  const isValid = Object.keys(billingErrors).length === 0 && Object.keys(shippingErrors).length === 0;

  return {
    isValid,
    errors: {
      billing: billingErrors,
      shipping: shippingErrors,
    },
  };
}
