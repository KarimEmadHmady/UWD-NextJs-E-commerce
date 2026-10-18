import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { useNotifications } from './useNotifications';
import { useCart } from './useCart';
import { createOrderApi } from '@/services/checkoutService';
import type { CheckoutAddress, PaymentMethod } from '@/types/checkout';
import { validateCheckoutForm, type ValidationErrors } from '@/lib/validation/checkoutValidation';

/**
 * Custom hook for managing checkout form state and validation.
 * Handles form state, validation, and order submission using the new checkout API.
 * This is a separate hook from useCheckout to avoid breaking the existing Redux-based checkout flow.
 */
export const useCheckoutForm = () => {
  const router = useRouter();
  const { notify } = useNotifications();
  const { items, itemsCount, clear, fetchCartFromServer } = useCart();

  // Form state
  const [billing, setBilling] = useState<Partial<CheckoutAddress>>({
    first_name: '',
    last_name: '',
    phone: '',
    email: '',
    address_1: '',
    address_2: '',
    city: '',
    state: '',
    postcode: '',
    country: 'EG',
  });

  const [shipping, setShipping] = useState<Partial<CheckoutAddress>>({
    first_name: '',
    last_name: '',
    phone: '',
    email: '',
    address_1: '',
    address_2: '',
    city: '',
    state: '',
    postcode: '',
    country: 'EG',
  });

  const [sameAsBilling, setSameAsBilling] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [validationErrors, setValidationErrors] = useState<{
    billing: ValidationErrors;
    shipping: ValidationErrors;
  }>({ billing: {}, shipping: {} });

  // Redirect to cart if empty
  useEffect(() => {
    if (itemsCount === 0) {
      notify('error', 'الكارت فارغ');
      router.push('/cart');
    }
  }, [itemsCount, router, notify]);

  // Sync shipping with billing when sameAsBilling changes
  useEffect(() => {
    if (sameAsBilling) {
      setShipping(billing);
    }
  }, [sameAsBilling, billing]);

  // Update billing field and clear its error
  const updateBillingField = useCallback((field: keyof CheckoutAddress, value: string) => {
    setBilling(prev => ({ ...prev, [field]: value }));
    setValidationErrors(prev => ({
      ...prev,
      billing: { ...prev.billing, [field]: '' },
    }));
  }, []);

  // Update shipping field and clear its error
  const updateShippingField = useCallback((field: keyof CheckoutAddress, value: string) => {
    setShipping(prev => ({ ...prev, [field]: value }));
    setValidationErrors(prev => ({
      ...prev,
      shipping: { ...prev.shipping, [field]: '' },
    }));
  }, []);

  // Validate form on blur (better UX than on-change for all fields)
  const validateBillingField = useCallback((field: keyof CheckoutAddress) => {
    const fieldErrors: ValidationErrors = {};
    const value = billing[field];

    // Simple validation for individual field
    if (['first_name', 'last_name', 'address_1', 'city', 'country'].includes(field)) {
      if (!value || (typeof value === 'string' && value.trim() === '')) {
        const arabicNames: Record<string, string> = {
          first_name: 'الاسم الأول مطلوب',
          last_name: 'الاسم الأخير مطلوب',
          address_1: 'العنوان مطلوب',
          city: 'المدينة مطلوبة',
          country: 'البلد مطلوب',
        };
        fieldErrors[field] = arabicNames[field];
      }
    } else if (field === 'phone' && value) {
      const phoneRegex = /^(01[0125]\d{8})|(\+20[1-9]\d{9})$/;
      if (!phoneRegex.test(value.trim())) {
        fieldErrors.phone = 'رقم الهاتف غير صحيح';
      }
    } else if (field === 'email' && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value.trim())) {
        fieldErrors.email = 'البريد الإلكتروني غير صحيح';
      }
    }

    setValidationErrors(prev => ({
      ...prev,
      billing: { ...prev.billing, ...fieldErrors },
    }));
  }, [billing]);

  // Validate shipping field on blur
  const validateShippingField = useCallback((field: keyof CheckoutAddress) => {
    if (sameAsBilling) return; // Skip if same as billing

    const fieldErrors: ValidationErrors = {};
    const value = shipping[field];

    if (['first_name', 'last_name', 'address_1', 'city', 'country'].includes(field)) {
      if (!value || (typeof value === 'string' && value.trim() === '')) {
        const arabicNames: Record<string, string> = {
          first_name: 'الاسم الأول مطلوب',
          last_name: 'الاسم الأخير مطلوب',
          address_1: 'العنوان مطلوب',
          city: 'المدينة مطلوبة',
          country: 'البلد مطلوب',
        };
        fieldErrors[field] = arabicNames[field];
      }
    } else if (field === 'phone' && value) {
      const phoneRegex = /^(01[0125]\d{8})|(\+20[1-9]\d{9})$/;
      if (!phoneRegex.test(value.trim())) {
        fieldErrors.phone = 'رقم الهاتف غير صحيح';
      }
    } else if (field === 'email' && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value.trim())) {
        fieldErrors.email = 'البريد الإلكتروني غير صحيح';
      }
    }

    setValidationErrors(prev => ({
      ...prev,
      shipping: { ...prev.shipping, ...fieldErrors },
    }));
  }, [shipping, sameAsBilling]);

  // Check if form is valid (for submit button)
  const isFormValid = useCallback(() => {
    const requiredBillingFields = ['first_name', 'last_name', 'phone', 'address_1', 'city', 'country'];
    const requiredShippingFields = sameAsBilling ? [] : ['first_name', 'last_name', 'phone', 'address_1', 'city', 'country'];

    const billingValid = requiredBillingFields.every(field => 
      billing[field as keyof CheckoutAddress] && 
      typeof billing[field as keyof CheckoutAddress] === 'string' && 
      (billing[field as keyof CheckoutAddress] as string).trim() !== ''
    );

    const shippingValid = requiredShippingFields.every(field =>
      shipping[field as keyof CheckoutAddress] &&
      typeof shipping[field as keyof CheckoutAddress] === 'string' &&
      (shipping[field as keyof CheckoutAddress] as string).trim() !== ''
    );

    // Validate phone format if provided
    const phoneRegex = /^(01[0125]\d{8})|(\+20[1-9]\d{9})$/;
    const billingPhoneValid = !billing.phone || phoneRegex.test(billing.phone.trim());
    const shippingPhoneValid = sameAsBilling || !shipping.phone || phoneRegex.test(shipping.phone.trim());

    return billingValid && shippingValid && billingPhoneValid && shippingPhoneValid && !!paymentMethod;
  }, [billing, shipping, sameAsBilling, paymentMethod]);

  // Mutation for creating order
  const createOrderMutation = useMutation({
    mutationFn: async () => {
      const finalShipping = sameAsBilling ? billing : shipping;
      
      const request = {
        payment_method: paymentMethod,
        billing: billing as CheckoutAddress,
        shipping: finalShipping as CheckoutAddress,
      };

      return createOrderApi(request);
    },
    onSuccess: async (data) => {
      notify('success', data.message);

      // Clear cart locally
      await clear();

      // Refetch cart to ensure it's cleared on server
      try {
        await fetchCartFromServer();
      } catch (error) {
        console.error('Error refetching cart after order:', error);
      }

      // Handle payment redirect or success page
      if (paymentMethod !== 'cod' && data.data?.order?.payment_url) {
        window.location.href = data.data.order.payment_url;
      } else {
        // Redirect to order confirmation page
        router.push(`/order-confirmation?order_id=${data.data?.order?.id}`);
      }
    },
    onError: (error: any) => {
      console.error('Checkout error:', error);
      const errorMessage = error.message || 'فشل إنشاء الطلب';
      notify('error', errorMessage);
    },
  });

  // Submit order
  const submitOrder = useCallback(() => {
    // Validate complete form
    const validation = validateCheckoutForm({
      billing,
      shipping: sameAsBilling ? billing : shipping,
      sameAsBilling,
      payment_method: paymentMethod,
    });

    if (!validation.isValid) {
      setValidationErrors(validation.errors);
      
      // Scroll to first error field
      const firstErrorField = Object.keys(validation.errors.billing)[0] || Object.keys(validation.errors.shipping)[0];
      if (firstErrorField) {
        const element = document.querySelector(`[name="${firstErrorField}"]`) as HTMLElement;
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          element.focus();
        }
      }

      notify('error', 'يرجى تصحيح الأخطاء في النموذج');
      return;
    }

    // Submit the order
    createOrderMutation.mutate();
  }, [billing, shipping, sameAsBilling, paymentMethod, createOrderMutation, notify]);

  return {
    // State
    billing,
    shipping,
    sameAsBilling,
    paymentMethod,
    validationErrors,
    isSubmitting: createOrderMutation.isPending,
    isFormValid: isFormValid(),

    // Actions
    setBilling,
    setShipping,
    setSameAsBilling,
    setPaymentMethod,
    updateBillingField,
    updateShippingField,
    validateBillingField,
    validateShippingField,
    submitOrder,
  };
};
