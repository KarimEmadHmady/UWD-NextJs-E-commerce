"use client"

import { notFound } from 'next/navigation';
import { useEffect, useState } from 'react';
import RevealOnScroll from '@/components/common/RevealOnScroll';
import ProductDetails from '@/components/product/ProductDetails/ProductDetails';
import { useProduct } from '@/hooks/useProducts';
import { convertApiProductToUI } from '@/components/product/product-data';
import Skeleton from '@/components/common/Skeleton';

import ProductSkeleton from './loading';

type ParamsType = {
  locale?: string;
  id?: string;
};

export default function ProductPage({ params }: { params: Promise<ParamsType> }) {
  const [resolvedParams, setResolvedParams] = useState<ParamsType | null>(null);
  const [productId, setProductId] = useState<number | null>(null);

  useEffect(() => {
    const resolveParams = async () => {
      const resolved = await params;
      setResolvedParams(resolved);
      if (resolved.id) {
        setProductId(Number(resolved.id));
      }
    };
    resolveParams();
  }, [params]);

  const { data: apiProduct, isLoading, error } = useProduct(productId || 0);

  if (!resolvedParams || !productId || isLoading) {
    return <ProductSkeleton />;
  }

  if (error || !apiProduct) {
    notFound();
    return null;
  }

  const product = convertApiProductToUI(apiProduct);

  return <ProductDetails product={product} />;
}
