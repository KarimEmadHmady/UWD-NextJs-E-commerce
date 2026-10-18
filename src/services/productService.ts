// src/services/productService.ts 
import { apiFetch } from '@/lib/api';
import type { Product, ProductsResponse } from '@/types/product';

export async function getProducts(params?: {
  page?: number;
  limit?: number;
  orderby?: string;
  order?: string;
}): Promise<ProductsResponse> {
  const queryParams = new URLSearchParams();
  if (params?.page) queryParams.append('page', params.page.toString());
  if (params?.limit) queryParams.append('limit', params.limit.toString());
  if (params?.orderby) queryParams.append('orderby', params.orderby);
  if (params?.order) queryParams.append('order', params.order);
  
  const url = `${process.env.NEXT_PUBLIC_API_URL}/products${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
  return apiFetch(url, {});
}

export async function getProductById(id: number): Promise<Product> {
  const url = `${process.env.NEXT_PUBLIC_API_URL}/product/${id}`;
  return apiFetch(url, {});
}

// Helper function to get all products (for backward compatibility)
export async function getAllProducts(): Promise<Product[]> {
  const response = await getProducts();
  return response.products;
} 