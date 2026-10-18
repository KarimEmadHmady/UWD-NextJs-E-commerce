// src/services/orderService.ts
import { apiFetch } from '@/lib/api';
import type { Order, CheckoutRequest, CheckoutResponse } from '@/types';

export function normalizeOrder(input: any): Order {
  if (!input || typeof input !== 'object') return input;

  // Unwrap if nested in { order: { ... } }
  const raw = input.order || (input.data && !Array.isArray(input.data) && (input.data.id || input.data.order_id) ? input.data : input);

  const rawItems = Array.isArray(raw.items)
    ? raw.items
    : (Array.isArray(raw.line_items)
        ? raw.line_items
        : (Array.isArray(raw.products)
            ? raw.products
            : (Array.isArray(raw.order_items)
                ? raw.order_items
                : (Array.isArray(raw.cart_items) ? raw.cart_items : []))));

  const items = rawItems.map((item: any, idx: number) => ({
    id: item.item_id || item.id || item.product_id || idx + 1,
    item_id: item.item_id || item.id,
    product_id: item.product_id,
    name: item.name || item.product_name || item.title || 'Product',
    quantity: Number(item.quantity || 1),
    price: typeof item.price === 'number'
      ? item.price
      : (parseFloat(item.price || item.total || item.subtotal || 0) || 0),
    subtotal: typeof item.subtotal === 'number'
      ? item.subtotal
      : (parseFloat(item.subtotal || item.total || 0) || 0),
    image: item.image || item.thumbnail || (item.media && (item.media.thumbnail || item.media.full)) || '',
    attributes: item.attributes || [],
  }));

  const itemsCount = raw.items_count !== undefined
    ? Number(raw.items_count)
    : items.length;

  const totalNum = typeof raw.total === 'number'
    ? raw.total
    : (parseFloat(raw.total || raw.order_total || 0) || 0);

  const subtotalNum = typeof raw.subtotal === 'number'
    ? raw.subtotal
    : (parseFloat(raw.subtotal || 0) || totalNum);

  const shippingNum = typeof raw.shipping_total === 'number'
    ? raw.shipping_total
    : (parseFloat(raw.shipping_total || raw.shipping || 0) || 0);

  const taxNum = typeof raw.tax_total === 'number'
    ? raw.tax_total
    : (parseFloat(raw.tax_total || raw.tax || 0) || 0);

  const discountNum = typeof raw.discount_total === 'number'
    ? raw.discount_total
    : (parseFloat(raw.discount_total || raw.discount || 0) || 0);

  const createdAt = raw.created_at || raw.createdAt || raw.date_created || '';
  const updatedAt = raw.updated_at || raw.updatedAt || '';

  const billingAddr = typeof raw.billing === 'object' && raw.billing
    ? [raw.billing.address_1, raw.billing.city, raw.billing.country].filter(Boolean).join(' - ')
    : '';
  const shippingAddr = typeof raw.shipping === 'object' && raw.shipping
    ? [raw.shipping.address_1, raw.shipping.city, raw.shipping.country].filter(Boolean).join(' - ')
    : '';

  const address = raw.address || shippingAddr || billingAddr || '';

  const paymentMethod = raw.payment_method_title || raw.payment_method || raw.paymentMethod || 'N/A';
  const shippingMethod = raw.fulfillment_type || raw.shipping_method || raw.shippingMethod || 'delivery';

  const orderId = String(raw.id || raw.order_id || raw.order_number || '');

  return {
    ...raw,
    id: orderId,
    order_id: raw.order_id || raw.id,
    order_number: raw.order_number || String(raw.id || ''),
    order_key: raw.order_key || '',
    currency: raw.currency || 'EGP',
    items,
    items_count: itemsCount,
    status: (raw.status || 'processing').toLowerCase(),
    total: totalNum,
    subtotal: subtotalNum,
    shipping: shippingNum,
    tax: taxNum,
    discount: discountNum,
    createdAt,
    created_at: createdAt,
    updated_at: updatedAt,
    address,
    paymentMethod,
    payment_method_title: raw.payment_method_title || paymentMethod,
    shippingMethod,
    is_paid: Boolean(raw.is_paid),
  };
}

export function extractOrdersList(data: any): Order[] {
  if (!data) return [];
  let list: any[] = [];

  if (Array.isArray(data)) {
    list = data;
  } else if (Array.isArray(data.data?.results)) {
    list = data.data.results;
  } else if (Array.isArray(data.results)) {
    list = data.results;
  } else if (Array.isArray(data.data?.orders)) {
    list = data.data.orders;
  } else if (Array.isArray(data.orders)) {
    list = data.orders;
  } else if (Array.isArray(data.data)) {
    list = data.data;
  } else if (data.data?.order || data.data?.order_id || data.data?.id) {
    list = [data.data.order || data.data];
  } else if (data.order || data.order_id || data.id) {
    list = [data.order || data];
  }

  const validOrders = list.filter((item: any) => item && typeof item === 'object');
  return validOrders.map(normalizeOrder);
}

export function extractPagination(data: any): { page: number; limit: number; total: number; pages: number } | null {
  if (!data) return null;
  const p = data.pagination || data.data?.pagination;
  if (p && typeof p === 'object') {
    return {
      page: Number(p.page) || 1,
      limit: Number(p.limit) || 10,
      total: Number(p.total) || 0,
      pages: Number(p.pages) || 1,
    };
  }
  return null;
}

export async function getOrders(
  pageOrToken?: number | string,
  limit?: number,
  token?: string
): Promise<any> {
  let page = 1;
  let activeLimit = limit || 10;
  let activeToken = '';

  if (typeof pageOrToken === 'number') {
    page = pageOrToken;
    activeToken = token || (typeof window !== 'undefined' ? localStorage.getItem('token') || '' : '');
  } else if (typeof pageOrToken === 'string') {
    activeToken = pageOrToken;
  } else {
    activeToken = typeof window !== 'undefined' ? localStorage.getItem('token') || '' : '';
  }

  const queryParams = new URLSearchParams({
    page: String(page),
    limit: String(activeLimit),
    per_page: String(activeLimit),
  }).toString();

  const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'https://backend.roxy-shawerma.com/wp-json/api/v1').replace(/\/+$/, '');
  
  const url = typeof window !== 'undefined' ? `/api/proxy/orders?${queryParams}` : `${API_BASE}/orders?${queryParams}`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (activeToken) {
    headers['Authorization'] = `Bearer ${activeToken}`;
  }

  try {
    const res = await fetch(url, {
      method: 'GET',
      headers,
      credentials: 'include',
    });

    if (!res.ok) {
      if (url.startsWith('/api/proxy')) {
        const fallbackRes = await fetch(`${API_BASE}/orders?${queryParams}`, {
          method: 'GET',
          headers,
        });
        if (fallbackRes.ok) {
          return fallbackRes.json();
        }
      }
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Failed to fetch orders');
    }

    return res.json();
  } catch (err) {
    const directRes = await fetch(`${API_BASE}/orders?${queryParams}`, {
      method: 'GET',
      headers,
    });
    if (directRes.ok) {
      return directRes.json();
    }
    throw err;
  }
}

export async function getOrderById(id: number | string, token?: string) {
  const activeToken = token || (typeof window !== 'undefined' ? localStorage.getItem('token') || '' : '');
  const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'https://backend.roxy-shawerma.com/wp-json/api/v1').replace(/\/+$/, '');
  const url = typeof window !== 'undefined' ? `/api/proxy/order/${id}` : `${API_BASE}/order/${id}`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (activeToken) {
    headers['Authorization'] = `Bearer ${activeToken}`;
  }

  try {
    const res = await fetch(url, { method: 'GET', headers, credentials: 'include' });
    if (!res.ok && url.startsWith('/api/proxy')) {
      const fallbackRes = await fetch(`${API_BASE}/order/${id}`, { method: 'GET', headers });
      if (fallbackRes.ok) return fallbackRes.json();
    }
    return res.json();
  } catch {
    const directRes = await fetch(`${API_BASE}/order/${id}`, { method: 'GET', headers });
    return directRes.json();
  }
}

export async function createOrderApi(checkoutData: CheckoutRequest): Promise<CheckoutResponse> {
  const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'https://backend.roxy-shawerma.com/wp-json/api/v1').replace(/\/+$/, '');
  return apiFetch(`${API_BASE}/checkout`, {
    method: 'POST',
    body: JSON.stringify(checkoutData),
    headers: { 'Content-Type': 'application/json' },
    useAuthToken: true,
  });
}