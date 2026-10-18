import { useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useQuery } from '@tanstack/react-query';
import { getOrders, extractOrdersList, normalizeOrder, extractPagination } from '@/services/orderService';
import { addOrder, setOrders, setLoading, setError } from '@/redux/features/order/orderSlice';
import { selectOrders, selectOrderLoading, selectOrderError } from '@/redux/features/order/orderSelectors';
import type { Order } from '@/types';

export default function useOrders(tokenProp?: string | null) {
  const dispatch = useDispatch();
  const reduxOrders = useSelector(selectOrders);
  const reduxLoading = useSelector(selectOrderLoading);
  const reduxError = useSelector(selectOrderError);

  const activeToken = tokenProp || (typeof window !== 'undefined' ? localStorage.getItem('token') : null);

  const { data: serverData, isLoading, error: queryError, refetch } = useQuery({
    queryKey: ['userOrders', activeToken],
    queryFn: () => getOrders(1, 10, activeToken || undefined),
    enabled: typeof window !== 'undefined' && !!activeToken,
    staleTime: 30000,
  });

  useEffect(() => {
    dispatch(setLoading(isLoading));
  }, [isLoading, dispatch]);

  useEffect(() => {
    if (queryError) {
      dispatch(setError((queryError as Error).message || 'Failed to fetch orders'));
    }
  }, [queryError, dispatch]);

  useEffect(() => {
    if (serverData) {
      const parsed = extractOrdersList(serverData);
      dispatch(setOrders(parsed));
    }
  }, [serverData, dispatch]);

  const pagination = extractPagination(serverData);

  const createOrder = useCallback((order: any) => {
    const normalized = normalizeOrder(order);
    dispatch(addOrder(normalized));
  }, [dispatch]);

  return {
    orders: reduxOrders,
    pagination,
    loading: isLoading || reduxLoading,
    error: queryError ? (queryError as Error).message : reduxError,
    refetch,
    createOrder,
  };
}