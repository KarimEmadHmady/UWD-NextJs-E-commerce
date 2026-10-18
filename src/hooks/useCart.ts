// src/hooks/useCart.ts
import { useCallback, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { 
  addToCart,
  removeFromCart,
  removeFromCartByKey,
  updateQuantity,
  clearCart,
  toggleCart,
  setCartLoading,
  setCartError,
  setServerCartData,
  syncCartFromServer,
} from '@/redux/features/cart/cartSlice';
import {
  selectCartItems,
  selectCartIsOpen,
  selectCartSubtotal,
  selectCartShipping,
  selectCartTax,
  selectCartTotal,
  selectCartItemsCount,
  selectCartIsLoading,
  selectCartError,
  selectServerCartCount,
  selectServerCartTotal,
} from '@/redux/features/cart/cartSelectors';
import type { CartItem, CartResponse, AddToCartRequest } from '@/types/cart';
import type { CartProduct } from '@/types/product';
import { 
  addToCartApi, 
  getCartItemsApi, 
  updateCartItemApi, 
  removeFromCartApi
} from '@/services/cartService';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNotifications } from './useNotifications';

// Constants
const DEFAULT_STOCK = 999;
const VAT_RATE = 0.14; // 14% VAT for Egypt

// Utility functions
const parsePrice = (price: string | number): number => {
  if (typeof price === 'number') return price;
  return parseFloat(price) || 0;
};

/**
 * Maps a raw server cart item (nested `product` shape returned by the API)
 * into the flat CartItem shape used across the app/Redux store.
 *
 * Server shape:
 * {
 *   cart_item_key, quantity, subtotal, variation_id?,
 *   product: { id, type, name, sku, pricing: { final, total }, media: { thumbnail, full }, attributes, permalink }
 * }
 */
const mapServerItem = (item: any): CartItem => ({
  cart_item_key: item.cart_item_key,
  product: item.product,
  product_id: item.product?.id,
  variation_id: item.variation_id,
  name: item.product?.name,
  image: item.product?.media?.thumbnail || item.product?.media?.full,
  permalink: item.product?.permalink ?? '',
  sku: item.product?.sku,
  type: item.product?.type,
  quantity: item.quantity,
  price: parsePrice(item.product?.pricing?.final ?? item.product?.pricing?.total),
  subtotal: parsePrice(item.subtotal),
  attributes: item.product?.attributes ?? [],
  id: item.product?.id,
  key: item.cart_item_key,
});

/**
 * Custom hook for managing the shopping cart state and actions.
 * Handles adding, removing, updating items, syncing with server, and toggling the cart UI.
 */
export const useCart = () => {
  const dispatch = useAppDispatch();
  // NOTE: queryClient not currently used for cache invalidation since we
  // manually merge/sync the Redux store. Kept available for future use
  // (e.g. queryClient.invalidateQueries({ queryKey: ['cart'] })) if the
  // manual-merge approach below is ever simplified.
  const queryClient = useQueryClient();
  const { notify } = useNotifications();
  
  const items = useAppSelector(selectCartItems);
  const isOpen = useAppSelector(selectCartIsOpen);
  const subtotal = useAppSelector(selectCartSubtotal);
  const shipping = useAppSelector(selectCartShipping);
  const tax = useAppSelector(selectCartTax);
  const total = useAppSelector(selectCartTotal);
  const itemsCount = useAppSelector(selectCartItemsCount);
  const isLoading = useAppSelector(selectCartIsLoading);
  const error = useAppSelector(selectCartError);
  const serverCartCount = useAppSelector(selectServerCartCount);
  const serverCartTotal = useAppSelector(selectServerCartTotal);

  // React Query for fetching cart data from server
  const { data: serverCart, isLoading: cartLoading, error: cartError, refetch: refetchCart } = useQuery({
    queryKey: ['cart'],
    queryFn: getCartItemsApi,
    enabled: true, // Enable automatic server sync on mount
  });

  // Normalized fetch error (distinct from mutation errors stored in Redux).
  // Use this one to decide whether to show a full-page error state, since
  // `error` (Redux) can also reflect a *previous* add/update/remove failure
  // that has nothing to do with the current cart load.
  const fetchError = cartError
    ? (cartError instanceof Error ? cartError.message : String(cartError))
    : null;

  // Mutation for adding product to cart
  const addToCartMutation = useMutation({
    mutationFn: (request: AddToCartRequest) =>
      addToCartApi(request),
    onMutate: async (request) => {
      dispatch(setCartError(null));
      // Optimistic update for immediate UI feedback
      const currentCount = serverCartCount || itemsCount;
      dispatch(setServerCartData({ 
        count: currentCount + request.quantity, 
        total: serverCartTotal 
      }));
    },
    onSuccess: async (data: CartResponse) => {
      dispatch(setCartError(null));
      notify('success', data.message);

      if (data.data?.items && data.data.items.length > 0) {
        const newItems: CartItem[] = data.data.items.map(mapServerItem);

        // merge مع الـ items الموجودة بدل replace
        const existingItems = items; // items من الـ Redux store
        const mergedItems = [...existingItems];

        newItems.forEach((newItem) => {
          const existingIndex = mergedItems.findIndex(
            (i) => i.product_id === newItem.product_id || i.id === newItem.product_id
          );
          if (existingIndex >= 0) {
            // حدّث الـ item الموجود
            mergedItems[existingIndex] = newItem;
          } else {
            // ضيف الـ item الجديد
            mergedItems.push(newItem);
          }
        });

        dispatch(syncCartFromServer(mergedItems));

        const summary = data.data.summary;
        if (summary) {
          dispatch(setServerCartData({
            count: mergedItems.length, // استخدم عدد الـ merged items مش الـ summary
            total: summary.total.toString(),
          }));
        }
      }
    },
    onError: (error: Error, variables) => {
      // Rollback optimistic update — must roll back by the SAME quantity
      // that was optimistically added in onMutate, not a hardcoded 1.
      const currentCount = serverCartCount || itemsCount;
      const requestedQty = variables?.quantity || 1;
      dispatch(setServerCartData({ 
        count: Math.max(0, currentCount - requestedQty), 
        total: serverCartTotal 
      }));
      dispatch(setCartError(error.message));
      notify('error', 'Failed to add product to cart');
    },
    onSettled: () => {
      dispatch(setCartLoading(false));
    },
  });

  // Mutation for updating product quantity
  const updateCartMutation = useMutation({
    mutationFn: ({ key, quantity, product_id, variation_id }: 
      { key: string; quantity: number; product_id?: number; variation_id?: number }) => {
      return updateCartItemApi(key, quantity, product_id, variation_id);
    },
    onMutate: async ({ key, quantity }) => {
      dispatch(setCartError(null));
      const itemToUpdate = items.find(item => item.key === key);
      if (itemToUpdate && itemToUpdate.id) {
        dispatch(updateQuantity({ id: itemToUpdate.id, quantity }));
      }
    },
    onSuccess: (data: CartResponse) => {
      dispatch(setCartError(null));
      notify('success', data.message);
    },
    onError: (error: Error) => {
      dispatch(setCartError(error.message));
      notify('error', 'Failed to update quantity');
    },
  });

  // Mutation for removing product from cart
  const removeFromCartMutation = useMutation({
    mutationFn: (key: string) => removeFromCartApi(key),
    onMutate: async (key) => {
      dispatch(setCartError(null));
      // Optimistic update
      const currentCount = serverCartCount || itemsCount;
      const itemToRemove = items.find(item => item.key === key);
      const quantityToRemove = itemToRemove?.quantity || 1;
      dispatch(setServerCartData({ count: Math.max(0, currentCount - quantityToRemove), total: serverCartTotal }));
      if (itemToRemove?.key) {
        dispatch(removeFromCartByKey(itemToRemove.key));
      }
    },
    onSuccess: async () => {
      notify('success', 'Product removed from cart');
      // Sync with server state after removal
      try { await refetchCart(); } catch {}
    },
    onError: (error: Error) => {
      // Rollback optimistic update
      const currentCount = serverCartCount || itemsCount;
      dispatch(setServerCartData({ count: currentCount, total: serverCartTotal }));
      dispatch(setCartError(error.message));
      notify('error', 'Failed to remove product');
    },
    onSettled: () => {
      dispatch(setCartLoading(false));
    },
  });

  // Sync cart items from localStorage to Redux on mount
  useEffect(() => {
    // Only load from localStorage if no server cart data exists
    if (items.length === 0 && !serverCart) {
      const stored = localStorage.getItem('cart_items');
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            // Filter out items without required fields (cart_item_key or product_id)
            const validItems = parsed.filter((item: CartItem) => {
              const hasKey = item.cart_item_key || item.key;
              const hasProductId = item.product_id || item.id;
              return hasKey || hasProductId;
            });
            
            validItems.forEach((item: CartItem) => {
              dispatch(addToCart(item));
            });
            
            // If we filtered out invalid items, update localStorage
            if (validItems.length !== parsed.length) {
              localStorage.setItem('cart_items', JSON.stringify(validItems));
            }
          }
        } catch (error) {
          console.error('Error parsing cart from localStorage:', error);
          // Clear corrupted localStorage data
          localStorage.removeItem('cart_items');
        }
      }
    }
  }, [dispatch, items.length, serverCart]);

  // Sync cart items from Redux to localStorage on change
  useEffect(() => {
    localStorage.setItem('cart_items', JSON.stringify(items));
  }, [items]);

  // Sync server cart data when it changes
  useEffect(() => {
    if (serverCart?.data?.items && serverCart.data.items.length > 0) {
      dispatch(setCartError(null));

      const items = serverCart.data.items;
      const summary = serverCart.data.summary;

      // Filter out items without required fields to prevent API errors
      const validItems = items.filter((item: any) => {
        const hasKey = item.cart_item_key;
        const hasProductId = item.product?.id || item.product_id;
        return hasKey || hasProductId;
      });

      if (validItems.length === 0) {
        // All items are invalid, clear cart
        console.warn('Server cart has no valid items, clearing cart');
        dispatch(syncCartFromServer([]));
        dispatch(setServerCartData({ count: 0, total: '0' }));
        return;
      }

      const localCartItems: CartItem[] = validItems.map(mapServerItem);

      dispatch(syncCartFromServer(localCartItems));
      dispatch(setServerCartData({ 
        count: summary?.items_count || validItems.length, 
        total: (summary?.total || 0).toString()
      }));
    } else if (serverCart?.data && Array.isArray(serverCart.data.items) && serverCart.data.items.length === 0) {
      // The server confirmed the cart is empty! Sync Redux & localStorage to empty.
      dispatch(setCartError(null));
      dispatch(syncCartFromServer([]));
      dispatch(setServerCartData({ count: 0, total: '0' }));
      if (typeof window !== 'undefined') {
        localStorage.removeItem('cart_items');
        localStorage.setItem('cart_items', '[]');
      }
    } else if (serverCart) {
      // الطلب رجع بنجاح لكن الكارت فاضية على السيرفر — امسح أي error قديم
      dispatch(setCartError(null));
    }
    // لو serverCart لسه مجتش (undefined) — مش بنعمل حاجة، الـ localStorage يفضل
  }, [serverCart, dispatch]);

  const addItem = useCallback((product: CartProduct, quantity = 1, variations?: any[]) => {
    
    dispatch(setCartLoading(true));
    const request: AddToCartRequest = {
      product_id: product.id,
      quantity,
      variation_id: variations?.[0]?.id
    };
    
    addToCartMutation.mutate(request);
  }, [addToCartMutation, dispatch]);

  const removeItem = useCallback((key: string) => {
    // Handle locally added rewards without hitting server
    if (key.startsWith('reward_') || key.startsWith('temp_')) {
      dispatch(removeFromCartByKey(key));
      const currentCount = serverCartCount || itemsCount;
      const itemToRemove = items.find(i => i.key === key);
      const quantityToRemove = itemToRemove?.quantity || 1;
      dispatch(setServerCartData({ count: Math.max(0, currentCount - quantityToRemove), total: serverCartTotal }));
      return;
    }
    dispatch(setCartLoading(true));
    removeFromCartMutation.mutate(key);
  }, [removeFromCartMutation, dispatch, items, itemsCount, serverCartCount, serverCartTotal]);

  // Remove a locally added item by product id (used for loyalty reward products)
  const removeLocalItemById = useCallback((productId: number) => {
    dispatch(removeFromCart(productId));
  }, [dispatch]);

  // Decrement quantity by 1 for a local item; remove entirely if becomes 0
  const decrementLocalItemById = useCallback((productId: number) => {
    const currentItem = (items || []).find(i => i.id === productId);
    if (!currentItem) return;
    const newQty = (currentItem.quantity || 0) - 1;
    if (newQty <= 0) {
      dispatch(removeFromCart(productId));
    } else {
      dispatch(updateQuantity({ id: productId, quantity: newQty }));
    }
  }, [dispatch, items]);

  const updateItemQuantity = useCallback((key: string, quantity: number) => {
    // Handle locally added rewards without hitting server
    if (key.startsWith('reward_') || key.startsWith('temp_')) {
      const itemToUpdate = items.find(i => i.key === key);
      if (itemToUpdate && itemToUpdate.id) {
        if (quantity <= 0) {
          dispatch(removeFromCart(itemToUpdate.id));
        } else {
          dispatch(updateQuantity({ id: itemToUpdate.id, quantity }));
        }
      }
      return;
    }

    // Validate key before sending to server
    if (!key || key === 'undefined' || key === 'null') {
      notify('error', 'Invalid cart item key');
      return;
    }

    const itemToUpdate = items.find(i => i.key === key || i.cart_item_key === key);
    updateCartMutation.mutate({
      key,
      quantity,
      product_id: itemToUpdate?.product_id ?? itemToUpdate?.id,
      variation_id: itemToUpdate?.variation_id,
    });
  }, [updateCartMutation, items, dispatch, notify]);

  const clear = useCallback(async () => {
    try {
      await (await import('@/services/cartService')).clearCartApi();
    } catch (e) {
      console.warn('clearCartApi error:', e);
    }
    dispatch(clearCart());
    dispatch(setServerCartData({ count: 0, total: '0' }));
    if (typeof window !== 'undefined') {
      localStorage.removeItem('cart_items');
      localStorage.setItem('cart_items', '[]');
    }
    queryClient.setQueryData(['cart'], {
      success: true,
      message: 'Cart cleared',
      data: {
        summary: { items_count: 0, subtotal: 0, discount_total: 0, tax_total: 0, shipping_total: 0, total: 0, currency: 'EGP' },
        items: [],
        coupons: [],
      },
    });
    queryClient.invalidateQueries({ queryKey: ['cart'] });
  }, [dispatch, queryClient]);

  const toggle = useCallback(() => {
    dispatch(toggleCart());
  }, [dispatch]);

  const fetchCartFromServer = useCallback(() => {
    refetchCart();
  }, [refetchCart]);

  // Add a custom item locally (used for loyalty free products)
  const addCustomItem = useCallback((product: CartProduct, quantity = 1) => {
    const customItem: any = {
      id: product.id,
      key: `reward_${product.id}_${Date.now()}`,
      name: product.name,
      quantity,
      price: product.price,
      images: product.images || [],
      description: product.description || '',
      category: product.category || 'Reward',
      stock: product.stock || 999,
      brand: product.brand || '',
      tags: product.tags || ['reward'],
    };
    dispatch(addToCart(customItem));
  }, [dispatch]);

  return {
    items,
    isOpen,
    subtotal,
    shipping,
    tax,
    total,
    itemsCount,
    isLoading,
    error,        // مرتبط بآخر عملية add/update/remove فشلت — استخدمه للـ toast/notification
    fetchError,   // مرتبط بفشل تحميل الكارت نفسها (useQuery) — ده اللي يستاهل يقفل الصفحة كلها
    serverCartCount,
    serverCartTotal,
    addItem,
    removeItem,
    updateItemQuantity,
    clear,
    toggle,
    fetchCartFromServer,
    addCustomItem,
    removeLocalItemById,
    decrementLocalItemById,
    addToCartMutation,
    updateCartMutation,
    removeFromCartMutation,
  };
};