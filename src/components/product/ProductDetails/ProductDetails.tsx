// src/components/product/ProductDetails/ProductDetails.tsx
"use client"

import { useState, useEffect, useRef } from "react"
import { createPortal } from "react-dom"
import Image from "next/image"
import Link from "next/link"
import { useLocale } from "next-intl"
import {
  Check,
  Minus,
  Plus,
  ShoppingCart,
  CreditCard,
  Heart,
  Share2,
  Truck,
  ShieldCheck,
  RotateCcw,
  ZoomIn,
  Facebook,
  Star,
  Sparkles,
  Flame,
  Tag,
  Box,
  Ruler,
  Scale,
  Copy,
  ExternalLink,
  Calendar,
  AlertCircle,
  ChevronRight,
  ChevronLeft,
  Package,
  Layers,
  FileText,
  BadgeCheck,
  Info,
} from "lucide-react"
import { FacebookShareButton, WhatsappShareButton, TwitterShareButton } from "react-share"
import Lightbox from "yet-another-react-lightbox"
import Zoom from "yet-another-react-lightbox/plugins/zoom"
import "yet-another-react-lightbox/styles.css"
import { Button } from "@/components/common/Button/Button"
import { Badge } from "@/components/common/Badge/Badge"
import { useCart } from "@/hooks/useCart"
import { useNotifications } from '@/hooks/useNotifications'
import type { Product } from "@/components/product/product-data"
import { useWishlist } from "@/hooks/useWishlist"
import { CartProduct } from "@/types/product"

interface ProductDetailsProps {
  product: Product
}

export default function ProductDetails({ product }: ProductDetailsProps) {
  const locale = useLocale();
  const isAr = locale === 'ar';
  const { addItem } = useCart();
  const { items: wishlistItems, addItem: addWishlist, removeItem: removeWishlist } = useWishlist();
  const { notify } = useNotifications();

  // Wishlist state
  const isLocallyInWishlist = wishlistItems.some((item) => item.id === product.id);
  const [isFavorite, setIsFavorite] = useState<boolean>(Boolean(product.is_favorite || isLocallyInWishlist));

  useEffect(() => {
    setIsFavorite(Boolean(product.is_favorite || wishlistItems.some((item) => item.id === product.id)));
  }, [product.is_favorite, wishlistItems, product.id]);

  // Gallery & Lightbox
  const featuredImg = product.images?.featured?.trim();
  const galleryImgs = Array.isArray(product.images?.gallery)
    ? product.images.gallery.filter((img) => typeof img === 'string' && img.trim() !== '' && img !== '/placeholder.svg')
    : [];
  const allImages = [
    ...(featuredImg && featuredImg !== '/placeholder.svg' ? [featuredImg] : []),
    ...galleryImgs,
  ];
  const finalImages = allImages.length > 0 ? allImages : ['/placeholder.svg'];

  const [selectedImage, setSelectedImage] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isImgLoading, setIsImgLoading] = useState(true);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Touch swipe for gallery (mobile)
  const touchStartX = useRef<number | null>(null);
  const goNext = () => setSelectedImage((prev) => (prev < finalImages.length - 1 ? prev + 1 : 0));
  const goPrev = () => setSelectedImage((prev) => (prev > 0 ? prev - 1 : finalImages.length - 1));
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || finalImages.length < 2) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(diff) < 50) return;
    // swipe left => next (LTR) / previous (RTL)
    const swipedLeft = diff < 0;
    if (swipedLeft !== isAr) goNext();
    else goPrev();
  };

  // Stock & Availability
  const isInStock = product.stock?.is_in_stock ?? (product.stock?.status === 'instock' || product.inStock);
  const stockQuantity = product.stock?.quantity;
  const isSoldIndividually = Boolean(product.stock?.sold_individually);
  const isPurchasable = product.flags?.purchasable !== false;
  const isLowStock = isInStock && stockQuantity !== null && stockQuantity !== undefined && stockQuantity <= 5 && stockQuantity > 0;
  
  const maxAllowedQuantity = isSoldIndividually
    ? 1
    : stockQuantity && stockQuantity > 0
    ? stockQuantity
    : isInStock
    ? 50
    : 0;

  // Quantity State
  const [quantity, setQuantity] = useState(isInStock && isPurchasable ? 1 : 0);

  useEffect(() => {
    if (!isInStock || !isPurchasable) {
      setQuantity(0);
    } else if (quantity === 0) {
      setQuantity(1);
    }
  }, [isInStock, isPurchasable]);

  const handleQuantityChange = (newQuantity: number) => {
    if (isSoldIndividually) return;
    if (newQuantity >= 1 && newQuantity <= maxAllowedQuantity) {
      setQuantity(newQuantity);
    }
  };

  // Attributes & Variations handling
  const hasAttributes = Array.isArray(product.attributes) && product.attributes.length > 0;
  const [selectedAttributes, setSelectedAttributes] = useState<Record<string, string>>({});

  useEffect(() => {
    if (hasAttributes && product.attributes) {
      const initial: Record<string, string> = {};
      product.attributes.forEach((attr) => {
        if (attr.options && attr.options.length > 0) {
          initial[attr.name] = attr.options[0];
        }
      });
      setSelectedAttributes(initial);
    }
  }, [product.attributes, hasAttributes]);

  const handleAttributeSelect = (attributeName: string, optionValue: string) => {
    setSelectedAttributes((prev) => ({
      ...prev,
      [attributeName]: optionValue,
    }));
  };

  // Pricing calculations
  const currency = product.pricing?.currency || (isAr ? 'ج.م' : 'EGP');
  const regularPrice = product.originalPrice ?? parseFloat(product.pricing?.regular_price || '0');
  const currentPrice = product.price;
  const hasDiscount = (product.isSale || product.pricing?.on_sale) && regularPrice > currentPrice;
  const savings = hasDiscount ? regularPrice - currentPrice : 0;

  // Reviews & Rating
  const rawReviewsObj = product.rawReviews || (typeof product.reviews === 'object' ? product.reviews : null);
  const avgRating = parseFloat(rawReviewsObj?.average_rating || String(product.rating || '0'));
  const reviewCount = rawReviewsObj?.review_count ?? (typeof product.reviews === 'number' ? product.reviews : 0);

  // Active Tab
  const [activeTab, setActiveTab] = useState<'description' | 'specifications' | 'reviews' | 'shipping'>('description');

  // Share URL
  const shareUrl = typeof window !== 'undefined' ? window.location.href : (product.permalink || '');
  const shareTitle = product.name;

  const handleCopyLink = () => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(shareUrl);
      notify('success', isAr ? 'تم نسخ رابط المنتج بنجاح!' : 'Product link copied to clipboard!');
      setIsShareOpen(false);
    }
  };

  // Wishlist toggle
  const handleWishlistToggle = () => {
    const wishlistProduct: CartProduct = {
      id: product.id,
      name: product.name,
      price: currentPrice,
      description: product.description?.short || product.description?.full || '',
      images: finalImages,
      category: product.categories?.[0]?.name || 'General',
      rating: avgRating || 4.5,
      stock: isInStock ? (stockQuantity ?? 10) : 0,
      brand: 'Roxy',
      tags: product.categories?.map((cat) => cat.name) || [],
    };

    if (isFavorite) {
      removeWishlist(product.id);
      setIsFavorite(false);
      notify('info', isAr ? 'تمت إزالة المنتج من المفضلة' : 'Removed from wishlist');
    } else {
      addWishlist(wishlistProduct);
      setIsFavorite(true);
      notify('success', isAr ? 'تمت إضافة المنتج إلى المفضلة' : 'Added to wishlist');
    }
  };

  // Add to Cart
  const handleAddToCart = async () => {
    if (!isInStock || !isPurchasable) return;
    setIsAddingToCart(true);
    try {
      const commonProduct: CartProduct = {
        id: product.id,
        name: product.name,
        price: currentPrice,
        description: product.description?.short || product.description?.full || '',
        images: finalImages,
        category: product.categories?.[0]?.name || 'General',
        rating: avgRating || 4.5,
        stock: isInStock ? (stockQuantity ?? 10) : 0,
        brand: 'Roxy',
        tags: product.categories?.map((category) => category.name) || [],
      };

      // Match variation if applicable
      const matchedVariation = product.variations?.find((v) => {
        const attrs = v.attributes;
        if (!attrs) return false;
        return Object.entries(selectedAttributes).every(([key, val]) => {
          if (Array.isArray(attrs)) {
            return attrs.some((attr: any) => attr.name === key && attr.option === val);
          }
          return (attrs as Record<string, string>)[key] === val;
        });
      });

      addItem(commonProduct, quantity, matchedVariation ? [matchedVariation] : undefined);
    } catch {
      notify('error', isAr ? 'حدث خطأ أثناء إضافة المنتج إلى السلة' : 'Failed to add product to cart');
    } finally {
      setIsAddingToCart(false);
    }
  };

  // Buy Now
  const handleBuyNow = async () => {
    if (!isInStock || !isPurchasable) return;
    try {
      await handleAddToCart();
      window.location.href = `/${locale}/checkout`;
    } catch {
      notify('error', isAr ? 'تعذر الانتقال إلى إتمام الطلب' : 'Failed to proceed to checkout');
    }
  };

  // Check dimensions availability
  const hasDimensions = Boolean(
    (product.dimensions?.length && product.dimensions.length.trim() !== '') ||
    (product.dimensions?.width && product.dimensions.width.trim() !== '') ||
    (product.dimensions?.height && product.dimensions.height.trim() !== '') ||
    (product.dimensions?.weight && product.dimensions.weight.trim() !== '')
  );

  const tabBtnClass = (tab: typeof activeTab) =>
    `relative py-3.5 px-3 sm:px-4 font-bold text-[13px] sm:text-base border-b-2 -mb-px transition-all flex items-center gap-1.5 sm:gap-2 whitespace-nowrap cursor-pointer shrink-0 ${
      activeTab === tab
        ? "border-secondary text-gray-900"
        : "border-transparent text-gray-500 hover:text-gray-900"
    }`;

  const specCardClass = "p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-gray-50 border border-gray-100 space-y-1";

  return (
    <div className="min-h-screen bg-gray-50 pb-28 pt-0 sm:pt-6 lg:pb-16">
      <div className="max-w-7xl mx-auto px-0 sm:px-6 lg:px-8">
        
        {/* Breadcrumb Navigation (single scrollable line on mobile) */}
        <nav className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-gray-500 px-4 sm:px-0 py-3 sm:py-0 sm:mb-6 overflow-x-auto whitespace-nowrap scrollbar-none">
          <Link href={`/${locale}`} className="hover:text-gray-900 transition-colors shrink-0">
            {isAr ? "الرئيسية" : "Home"}
          </Link>
          <span className="text-gray-300 shrink-0">/</span>
          <Link href={`/${locale}/shop`} className="hover:text-gray-900 transition-colors shrink-0">
            {isAr ? "المتجر" : "Shop"}
          </Link>
          {product.categories?.[0] && (
            <>
              <span className="text-gray-300 shrink-0">/</span>
              <Link
                href={`/${locale}/shop/${product.categories[0].slug}`}
                className="hover:text-gray-900 transition-colors font-medium text-gray-700 shrink-0"
              >
                {product.categories[0].name}
              </Link>
            </>
          )}
          <span className="text-gray-300 shrink-0 hidden sm:inline">/</span>
          <span className="text-gray-900 font-semibold truncate max-w-[200px] hidden sm:inline">
            {product.name}
          </span>
        </nav>

        {/* Main Product Showcase */}
        <div className="bg-white sm:rounded-3xl p-0 sm:p-6 lg:p-8 sm:shadow-sm sm:border border-gray-100">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 lg:gap-12">
            
            {/* Left: Gallery */}
            <div className="lg:col-span-5 space-y-3 lg:space-y-4">
              {/* Main Preview */}
              <div
                className="relative bg-gray-50 sm:rounded-2xl overflow-hidden aspect-square sm:border border-gray-200/70 group cursor-zoom-in select-none"
                onClick={() => setIsLightboxOpen(true)}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              >
                {/* Status Badges Overlay */}
                <div className="absolute top-3 start-3 z-10 flex flex-col gap-1.5 items-start pointer-events-none">
                  {(product.is_new || product.isNew) && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-bold bg-emerald-600 text-white shadow-md shadow-emerald-600/30">
                      <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      {isAr ? "جديد" : "NEW"}
                    </span>
                  )}
                  {product.featured && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-bold bg-amber-500 text-white shadow-md shadow-amber-500/30">
                      <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-white" />
                      {isAr ? "مميز" : "FEATURED"}
                    </span>
                  )}
                  {hasDiscount && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-bold bg-rose-600 text-white shadow-md shadow-rose-600/30">
                      <Flame className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-white" />
                      {(product.discount ?? 0) > 0 ? `-${product.discount}%` : (isAr ? "خصم" : "SALE")}
                    </span>
                  )}
                </div>

                {/* Floating Quick Action Buttons */}
                <div className="absolute top-3 end-3 z-10 flex flex-col gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleWishlistToggle();
                    }}
                    aria-label="Wishlist"
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all duration-300 shadow-md backdrop-blur-md cursor-pointer ${
                      isFavorite
                        ? "bg-rose-50 text-rose-600 border border-rose-200"
                        : "bg-white/90 hover:bg-white text-gray-700 hover:text-gray-900 border border-gray-200"
                    }`}
                  >
                    <Heart className={`w-[18px] h-[18px] sm:w-5 sm:h-5 ${isFavorite ? "fill-rose-600 text-rose-600" : ""}`} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsLightboxOpen(true);
                    }}
                    aria-label="Zoom Image"
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 hover:bg-white text-gray-700 hover:text-gray-900 flex items-center justify-center transition-all duration-300 shadow-md backdrop-blur-md border border-gray-200 cursor-pointer"
                  >
                    <ZoomIn className="w-[18px] h-[18px] sm:w-5 sm:h-5" />
                  </button>
                </div>

                {/* Loading indicator */}
                {isImgLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-50 animate-pulse z-0">
                    <div className="w-10 h-10 rounded-full border-4 border-gray-200 border-t-gray-800 animate-spin" />
                  </div>
                )}

                {/* Main Image */}
                <Image
                  src={finalImages[selectedImage] || "/placeholder.svg"}
                  alt={product.name}
                  fill
                  className="object-contain p-2 sm:p-4 transition-transform duration-500 lg:group-hover:scale-105"
                  quality={90}
                  priority
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 40vw"
                  onLoadingComplete={() => setIsImgLoading(false)}
                  onError={() => setIsImgLoading(false)}
                />

                {/* Next/Prev overlay buttons (desktop hover only) */}
                {finalImages.length > 1 && (
                  <>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        goPrev();
                      }}
                      className="hidden lg:flex absolute start-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-gray-800 items-center justify-center shadow-md backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer"
                      aria-label="Previous image"
                    >
                      {isAr ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        goNext();
                      }}
                      className="hidden lg:flex absolute end-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-gray-800 items-center justify-center shadow-md backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer"
                      aria-label="Next image"
                    >
                      {isAr ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                    </button>

                    {/* Dots + counter (mobile) */}
                    <div className="lg:hidden absolute bottom-3 inset-x-0 z-10 flex items-center justify-center gap-1.5 pointer-events-none">
                      {finalImages.map((_, i) => (
                        <span
                          key={i}
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            selectedImage === i ? "w-5 bg-gray-800" : "w-1.5 bg-gray-400/70"
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Thumbnails list */}
              {finalImages.length > 1 && (
                <div className="flex gap-2 sm:gap-3 overflow-x-auto px-4 sm:px-0 pb-1 scrollbar-none">
                  {finalImages.map((thumb, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        setIsImgLoading(true);
                        setSelectedImage(index);
                      }}
                      className={`relative w-16 h-16 sm:w-20 sm:h-20 flex-shrink-0 bg-gray-50 rounded-lg sm:rounded-xl overflow-hidden border-2 transition-all duration-200 cursor-pointer ${
                        selectedImage === index
                          ? "border-secondary shadow-sm"
                          : "border-gray-200 hover:border-gray-400 opacity-70 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={thumb || "/placeholder.svg"}
                        alt={`${product.name} - ${index + 1}`}
                        fill
                        className="object-contain p-1"
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Lightbox Component */}
              <Lightbox
                open={isLightboxOpen}
                close={() => setIsLightboxOpen(false)}
                index={selectedImage}
                plugins={[Zoom]}
                zoom={{
                  maxZoomPixelRatio: 5,
                  zoomInMultiplier: 2,
                }}
                slides={finalImages.map((src) => ({ src }))}
                on={{
                  view: ({ index }) => setSelectedImage(index),
                }}
              />
            </div>

            {/* Right: Product Details & Purchase Actions */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-5 px-4 sm:px-0 pt-5 sm:pt-6 lg:pt-0 pb-5 sm:pb-0">
              
              <div className="space-y-4">
                {/* Categories & SKU */}
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                    {product.categories?.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/${locale}/shop/${cat.slug}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-800 transition-colors"
                      >
                        <Tag className="w-3 h-3 text-gray-500" />
                        {cat.name}
                      </Link>
                    ))}
                    {product.type && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] sm:text-xs font-medium bg-gray-100 text-gray-600 uppercase tracking-wider">
                        {product.type}
                      </span>
                    )}
                  </div>

                  {product.sku && (
                    <span className="text-[11px] sm:text-xs text-gray-500 font-mono">
                      SKU: <strong className="text-gray-700">{product.sku}</strong>
                    </span>
                  )}
                </div>

                {/* Product Title */}
                <h1 className="text-xl sm:text-3xl lg:text-4xl font-extrabold text-gray-900 tracking-tight leading-snug">
                  {product.name}
                </h1>

                {/* Rating & Reviews */}
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="flex items-center">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < Math.floor(avgRating)
                            ? "fill-amber-400 text-amber-400"
                            : i < avgRating
                            ? "fill-amber-200 text-amber-400"
                            : "text-gray-300"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm font-bold text-gray-800">
                    {avgRating > 0 ? avgRating.toFixed(1) : (isAr ? "جديد" : "New")}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('reviews')}
                    className="text-xs sm:text-sm text-gray-500 hover:text-gray-900 cursor-pointer"
                  >
                    ({reviewCount} {isAr ? "تقييم" : "reviews"})
                  </button>
                </div>

                {/* Pricing Box */}
                <div className="p-3.5 sm:p-4 rounded-2xl bg-gray-50 border border-gray-200/80 space-y-2">
                  <div className="flex items-center gap-x-3 gap-y-1.5 flex-wrap">
                    <span className="text-2xl sm:text-4xl font-black text-gray-900 tracking-tight">
                      {currentPrice.toLocaleString()} <span className="text-base sm:text-2xl font-bold">{currency}</span>
                    </span>
                    {hasDiscount && (
                      <span className="text-sm sm:text-xl text-gray-400 line-through">
                        {regularPrice.toLocaleString()} {currency}
                      </span>
                    )}
                    {hasDiscount && savings > 0 && (
                      <span className="px-2 py-1 rounded-md text-[11px] sm:text-xs font-bold bg-rose-50 text-rose-600 border border-rose-200">
                        {isAr ? `وفرت ${savings.toLocaleString()} ${currency}` : `Save ${savings.toLocaleString()} ${currency}`}
                      </span>
                    )}
                  </div>

                  {/* Tax Information */}
                  <div className="flex items-center gap-2 text-[11px] sm:text-xs text-gray-500">
                    {product.pricing?.taxable ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <Check className="w-3.5 h-3.5" />
                        {isAr ? "الأسعار تشمل ضريبة القيمة المضافة" : "Price includes VAT"}
                      </span>
                    ) : (
                      <span>{isAr ? "غير خاضع للضريبة" : "Tax exempt"}</span>
                    )}
                  </div>
                </div>

                {/* Stock & Availability Indicator */}
                <div className="flex items-center gap-2 flex-wrap">
                  {isInStock ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      {stockQuantity !== null && stockQuantity !== undefined
                        ? isAr
                          ? `متوفر (${stockQuantity} قطع)`
                          : `In Stock (${stockQuantity} available)`
                        : isAr
                        ? "متوفر في المخزون"
                        : "In Stock"}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200">
                      <span className="w-2 h-2 rounded-full bg-rose-500" />
                      {isAr ? "غير متوفر حالياً" : "Out of Stock"}
                    </span>
                  )}

                  {isLowStock && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {isAr ? `كمية محدودة! متبقي ${stockQuantity} فقط` : `Low Stock! Only ${stockQuantity} left`}
                    </span>
                  )}

                  {product.stock?.backorders === 'yes' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                      <RotateCcw className="w-3.5 h-3.5" />
                      {isAr ? "الطلب المسبق متاح" : "Backorders allowed"}
                    </span>
                  )}

                  {isSoldIndividually && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-medium bg-purple-50 text-purple-700 border border-purple-200">
                      <Box className="w-3.5 h-3.5" />
                      {isAr ? "قطعة واحدة فقط لكل طلب" : "Sold individually (1 max)"}
                    </span>
                  )}
                </div>

                {/* Short Description */}
                {product.description?.short && (
                  <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
                    {product.description.short}
                  </p>
                )}

                {/* Dynamic Attributes */}
                {hasAttributes && product.attributes && (
                  <div className="space-y-4 pt-4 border-t border-gray-100">
                    {product.attributes.map((attr, attrIdx) => (
                      <div key={attrIdx} className="space-y-2">
                        <label className="text-sm font-bold text-gray-800 flex items-center gap-2">
                          <span>{attr.name}</span>
                          <span className="text-xs font-normal text-gray-500">
                            ({selectedAttributes[attr.name] || (isAr ? 'اختر' : 'Select')})
                          </span>
                        </label>
                        <div className="flex gap-2 flex-wrap">
                          {attr.options?.map((optionVal) => {
                            const isSelected = selectedAttributes[attr.name] === optionVal;
                            return (
                              <button
                                key={optionVal}
                                type="button"
                                onClick={() => handleAttributeSelect(attr.name, optionVal)}
                                className={`min-w-[44px] px-3.5 sm:px-4 py-2 rounded-lg sm:rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer border ${
                                  isSelected
                                    ? "bg-gray-800 text-white border-gray-800 shadow-sm"
                                    : "bg-white text-gray-800 border-gray-300 hover:border-gray-800"
                                }`}
                              >
                                {optionVal}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Quantity Controls */}
                <div className="pt-4 border-t border-gray-100 flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-bold text-gray-800">
                      {isAr ? "الكمية" : "Quantity"}
                    </span>
                    {isSoldIndividually ? (
                      <span className="text-xs text-amber-600 font-medium">
                        {isAr ? "يُباع بشكل فردي فقط" : "Sold individually"}
                      </span>
                    ) : (
                      stockQuantity && stockQuantity > 0 && (
                        <span className="text-xs text-gray-500">
                          {isAr ? `(الحد الأقصى: ${maxAllowedQuantity})` : `(Max: ${maxAllowedQuantity})`}
                        </span>
                      )
                    )}
                  </div>

                  <div className="flex items-center border border-gray-300 rounded-xl bg-white shadow-sm overflow-hidden">
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(quantity - 1)}
                      disabled={quantity <= 1 || isSoldIndividually || !isInStock || !isPurchasable}
                      className="w-11 h-11 flex items-center justify-center hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-4 h-4 text-gray-700" />
                    </button>
                    <span className="w-12 text-center font-bold text-gray-900 text-base select-none">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(quantity + 1)}
                      disabled={quantity >= maxAllowedQuantity || isSoldIndividually || !isInStock || !isPurchasable}
                      className="w-11 h-11 flex items-center justify-center hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-4 h-4 text-gray-700" />
                    </button>
                  </div>
                </div>

                {/* Not Purchasable Notice */}
                {!isPurchasable && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{isAr ? "هذا المنتج غير متاح للشراء في الوقت الحالي" : "This product is currently not available for purchase."}</span>
                  </div>
                )}

                {/* Main Action Buttons (desktop/tablet; mobile uses sticky bar) */}
                <div className="hidden lg:flex flex-row gap-3 pt-2">
                  <Button
                    className="flex-1 py-6 text-base font-bold bg-secondary hover:bg-secondary/90 text-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 active:scale-[0.98] cursor-pointer disabled:opacity-50"
                    disabled={!isInStock || !isPurchasable || isAddingToCart}
                    onClick={handleAddToCart}
                  >
                    <ShoppingCart className="w-5 h-5 me-2" />
                    {isAddingToCart ? (
                      <span className="flex items-center gap-2">
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        {isAr ? "جاري الإضافة..." : "Adding..."}
                      </span>
                    ) : (
                      isAr ? "أضف إلى السلة" : "Add to Cart"
                    )}
                  </Button>

                  <Button
                    className="flex-1 py-6 text-base font-bold bg-gray-800 hover:bg-gray-900 text-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 active:scale-[0.98] cursor-pointer disabled:opacity-50"
                    disabled={!isInStock || !isPurchasable}
                    onClick={handleBuyNow}
                  >
                    <CreditCard className="w-5 h-5 me-2" />
                    {isAr ? "شراء الآن" : "Buy Now"}
                  </Button>
                </div>

                {/* Wishlist & Share Row */}
                <div className="flex gap-2.5 sm:gap-3 pt-1">
                  <Button
                    variant="outline"
                    className={`flex-1 py-2.5 text-sm rounded-xl border transition-all duration-300 cursor-pointer ${
                      isFavorite
                        ? "bg-rose-50 text-rose-600 border-rose-300 hover:bg-rose-100"
                        : "bg-white hover:bg-gray-50 text-gray-700 border-gray-300"
                    }`}
                    onClick={handleWishlistToggle}
                  >
                    <Heart className={`w-4 h-4 me-2 ${isFavorite ? "fill-rose-600 text-rose-600" : ""}`} />
                    {isFavorite ? (isAr ? "في المفضلة" : "In Wishlist") : (isAr ? "أضف للمفضلة" : "Add to Wishlist")}
                  </Button>

                  <div className="relative flex-1">
                    <Button
                      variant="outline"
                      className="w-full py-2.5 text-sm rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 transition-all duration-300 cursor-pointer"
                      onClick={() => setIsShareOpen(!isShareOpen)}
                    >
                      <Share2 className="w-4 h-4 me-2" />
                      {isAr ? "مشاركة" : "Share"}
                    </Button>

                    {/* Share Popup */}
                    {isShareOpen && (
                      <div className="absolute end-0 bottom-full mb-2 lg:bottom-auto lg:mb-0 lg:mt-2 w-60 sm:w-64 bg-white rounded-2xl shadow-xl border border-gray-200 p-2.5 space-y-1 z-50 animate-in fade-in zoom-in-95 duration-150">
                        <FacebookShareButton url={shareUrl} title={shareTitle} className="w-full">
                          <div className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium hover:bg-blue-50 text-blue-700 transition-colors">
                            <Facebook className="w-4 h-4" />
                            <span>Facebook</span>
                          </div>
                        </FacebookShareButton>

                        <WhatsappShareButton url={shareUrl} title={shareTitle} className="w-full">
                          <div className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium hover:bg-emerald-50 text-emerald-700 transition-colors">
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                            </svg>
                            <span>WhatsApp</span>
                          </div>
                        </WhatsappShareButton>

                        <TwitterShareButton url={shareUrl} title={shareTitle} className="w-full">
                          <div className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium hover:bg-gray-100 text-gray-800 transition-colors">
                            <span className="font-bold text-sm">𝕏</span>
                            <span>Twitter / X</span>
                          </div>
                        </TwitterShareButton>

                        <button
                          type="button"
                          onClick={handleCopyLink}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium hover:bg-gray-100 text-gray-800 transition-colors cursor-pointer border-t border-gray-100 mt-1"
                        >
                          <Copy className="w-4 h-4 text-gray-600" />
                          <span>{isAr ? "نسخ الرابط" : "Copy Link"}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Service & Delivery Trust Badges */}
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3 pt-5 border-t border-gray-100">
                <div className="flex items-center gap-2.5 sm:gap-3 p-2.5 sm:p-3 rounded-xl bg-gray-50 border border-gray-100">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                    <Truck className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs sm:text-sm font-bold text-gray-900 truncate">
                      {isAr ? "توصيل سريع" : "Fast Delivery"}
                    </h4>
                    <p className="text-[10px] sm:text-[11px] text-gray-500 leading-tight">
                      {isAr ? "توصيل طازج لباب منزلك" : "Delivered fresh to you"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 sm:gap-3 p-2.5 sm:p-3 rounded-xl bg-gray-50 border border-gray-100">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs sm:text-sm font-bold text-gray-900 truncate">
                      {isAr ? "جودة مضمونة" : "Fresh Guarantee"}
                    </h4>
                    <p className="text-[10px] sm:text-[11px] text-gray-500 leading-tight">
                      {isAr ? "مكونات طازجة 100%" : "100% natural ingredients"}
                    </p>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Detailed Tabs Section */}
        <div className="mt-2.5 sm:mt-8 bg-white sm:rounded-3xl px-4 sm:px-6 lg:px-8 pt-1 sm:pt-2 pb-5 sm:pb-6 sm:shadow-sm sm:border border-gray-100">
          
          {/* Tab Navigation */}
          <div className="flex border-b border-gray-200 overflow-x-auto scrollbar-none gap-1 sm:gap-3 -mx-4 px-4 sm:mx-0 sm:px-0">
            <button onClick={() => setActiveTab('description')} className={tabBtnClass('description')}>
              <FileText className="w-4 h-4 hidden sm:block" />
              <span>{isAr ? "الوصف الكامل" : "Full Description"}</span>
            </button>

            <button onClick={() => setActiveTab('specifications')} className={tabBtnClass('specifications')}>
              <Layers className="w-4 h-4 hidden sm:block" />
              <span>{isAr ? "المواصفات والبيانات" : "Specifications"}</span>
            </button>

            <button onClick={() => setActiveTab('reviews')} className={tabBtnClass('reviews')}>
              <Star className="w-4 h-4 hidden sm:block" />
              <span>{isAr ? `التقييمات (${reviewCount})` : `Reviews (${reviewCount})`}</span>
            </button>

            <button onClick={() => setActiveTab('shipping')} className={tabBtnClass('shipping')}>
              <Package className="w-4 h-4 hidden sm:block" />
              <span>{isAr ? "الشحن والسياسات" : "Shipping & Policies"}</span>
            </button>
          </div>

          {/* Tab Content */}
          <div className="pt-5 sm:pt-6">
            
            {/* 1. Description Tab */}
            {activeTab === 'description' && (
              <div className="space-y-4 max-w-4xl">
                {product.description?.full ? (
                  <div
                    className="prose prose-sm sm:prose-base prose-neutral max-w-none text-gray-700 leading-relaxed prose-img:rounded-xl prose-img:max-w-full"
                    dangerouslySetInnerHTML={{ __html: product.description.full }}
                  />
                ) : product.description?.short ? (
                  <div
                    className="prose prose-sm sm:prose-base prose-neutral max-w-none text-gray-700 leading-relaxed prose-img:rounded-xl prose-img:max-w-full"
                    dangerouslySetInnerHTML={{ __html: product.description.short }}
                  />
                ) : (
                  <div className="p-8 text-center bg-gray-50 rounded-2xl text-gray-500">
                    <Info className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                    <p className="text-sm">{isAr ? "لا يوجد وصف إضافي متوفر لهذا المنتج في الوقت الحالي." : "No additional description available for this product at the moment."}</p>
                  </div>
                )}
              </div>
            )}

            {/* 2. Specifications Tab */}
            {activeTab === 'specifications' && (
              <div className="space-y-5">
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
                  
                  {/* SKU */}
                  <div className={specCardClass}>
                    <span className="text-[11px] sm:text-xs text-gray-500 font-medium">
                      {isAr ? "رمز المنتج (SKU)" : "SKU"}
                    </span>
                    <p className="text-sm font-bold text-gray-900 font-mono break-all">
                      {product.sku || (isAr ? "غير محدد" : "N/A")}
                    </p>
                  </div>

                  {/* Product ID */}
                  <div className={specCardClass}>
                    <span className="text-[11px] sm:text-xs text-gray-500 font-medium">
                      {isAr ? "رقم المنتج (ID)" : "Product ID"}
                    </span>
                    <p className="text-sm font-bold text-gray-900">
                      #{product.id}
                    </p>
                  </div>

                  {/* Type */}
                  <div className={specCardClass}>
                    <span className="text-[11px] sm:text-xs text-gray-500 font-medium">
                      {isAr ? "نوع المنتج" : "Type"}
                    </span>
                    <p className="text-sm font-bold text-gray-900 capitalize">
                      {product.type === "simple"
                        ? (isAr ? "منتج بسيط" : "Simple Product")
                        : product.type === "variable"
                        ? (isAr ? "منتج متعدد الخيارات" : "Variable Product")
                        : product.type || "-"}
                    </p>
                  </div>

                  {/* Status */}
                  <div className={specCardClass}>
                    <span className="text-[11px] sm:text-xs text-gray-500 font-medium">
                      {isAr ? "حالة النشر" : "Status"}
                    </span>
                    <p className="text-sm font-bold text-emerald-700 capitalize">
                      {product.status === "publish" ? (isAr ? "منشور وفعال" : "Published") : product.status}
                    </p>
                  </div>

                  {/* Stock Status */}
                  <div className={specCardClass}>
                    <span className="text-[11px] sm:text-xs text-gray-500 font-medium">
                      {isAr ? "حالة المخزون" : "Stock Status"}
                    </span>
                    <p className={`text-sm font-bold ${isInStock ? "text-emerald-700" : "text-rose-700"}`}>
                      {isInStock ? (isAr ? "متوفر" : "In Stock") : (isAr ? "غير متوفر" : "Out of Stock")}
                      {stockQuantity !== null && stockQuantity !== undefined && ` (${stockQuantity})`}
                    </p>
                  </div>

                  {/* Tax Status */}
                  <div className={specCardClass}>
                    <span className="text-[11px] sm:text-xs text-gray-500 font-medium">
                      {isAr ? "الضريبة" : "Tax Status"}
                    </span>
                    <p className="text-sm font-bold text-gray-900 capitalize">
                      {product.pricing?.taxable
                        ? (isAr ? "خاضع لضريبة القيمة المضافة" : "Taxable")
                        : (isAr ? "معفى من الضريبة" : "Non-taxable")}
                    </p>
                  </div>

                  {/* Required Shipping */}
                  <div className={specCardClass}>
                    <span className="text-[11px] sm:text-xs text-gray-500 font-medium">
                      {isAr ? "التوصيل والشحن" : "Shipping"}
                    </span>
                    <p className="text-sm font-bold text-gray-900">
                      {product.shipping?.required_shipping
                        ? (isAr ? "يتطلب شحن وتوصيل" : "Requires Shipping")
                        : (isAr ? "لا يتطلب شحن" : "No shipping required")}
                    </p>
                  </div>

                  {/* Shipping Class */}
                  {product.shipping?.shipping_class && (
                    <div className={specCardClass}>
                      <span className="text-[11px] sm:text-xs text-gray-500 font-medium">
                        {isAr ? "فئة الشحن" : "Shipping Class"}
                      </span>
                      <p className="text-sm font-bold text-gray-900">
                        {product.shipping.shipping_class}
                      </p>
                    </div>
                  )}

                  {/* Dimensions if available */}
                  {hasDimensions && (
                    <>
                      {(product.dimensions?.length || product.dimensions?.width || product.dimensions?.height) && (
                        <div className={specCardClass}>
                          <span className="text-[11px] sm:text-xs text-gray-500 font-medium flex items-center gap-1">
                            <Ruler className="w-3.5 h-3.5" />
                            {isAr ? "الأبعاد (طول × عرض × ارتفاع)" : "Dimensions (L × W × H)"}
                          </span>
                          <p className="text-sm font-bold text-gray-900">
                            {`${product.dimensions.length || '-'} × ${product.dimensions.width || '-'} × ${product.dimensions.height || '-'}`}
                          </p>
                        </div>
                      )}

                      {product.dimensions?.weight && (
                        <div className={specCardClass}>
                          <span className="text-[11px] sm:text-xs text-gray-500 font-medium flex items-center gap-1">
                            <Scale className="w-3.5 h-3.5" />
                            {isAr ? "الوزن" : "Weight"}
                          </span>
                          <p className="text-sm font-bold text-gray-900">
                            {product.dimensions.weight}
                          </p>
                        </div>
                      )}
                    </>
                  )}

                  {/* Categories */}
                  <div className={specCardClass}>
                    <span className="text-[11px] sm:text-xs text-gray-500 font-medium">
                      {isAr ? "الفئات" : "Categories"}
                    </span>
                    <div className="flex gap-x-2 gap-y-0.5 flex-wrap pt-0.5">
                      {product.categories?.map((cat) => (
                        <Link
                          key={cat.id}
                          href={`/${locale}/shop/${cat.slug}`}
                          className="text-sm font-semibold text-gray-800 underline-offset-2 hover:underline hover:text-secondary"
                        >
                          {cat.name}
                        </Link>
                      ))}
                    </div>
                  </div>

                  {/* Creation Date */}
                  {product.seo?.created_at && (
                    <div className={specCardClass}>
                      <span className="text-[11px] sm:text-xs text-gray-500 font-medium flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {isAr ? "تاريخ الإضافة" : "Date Added"}
                      </span>
                      <p className="text-sm font-bold text-gray-900">
                        {new Date(product.seo.created_at).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                  )}

                  {/* Flags (Digital, Downloadable, Purchasable) */}
                  <div className={specCardClass}>
                    <span className="text-[11px] sm:text-xs text-gray-500 font-medium">
                      {isAr ? "خصائص المنتج" : "Flags"}
                    </span>
                    <p className="text-sm font-bold text-gray-900">
                      {product.flags?.virtual
                        ? (isAr ? "منتج رقمي / افتراضي" : "Virtual")
                        : (isAr ? "منتج مادي" : "Physical item")}
                      {product.flags?.downloadable && (isAr ? " (قابل للتنزيل)" : " (Downloadable)")}
                    </p>
                  </div>

                </div>

                {/* Direct Permalink Link */}
                {product.permalink && (
                  <div className="pt-1">
                    <a
                      href={product.permalink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-xs text-gray-500 hover:text-gray-900 transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>{isAr ? "عرض الرابط المباشر في المتجر" : "View original product permalink"}</span>
                    </a>
                  </div>
                )}
              </div>
            )}

            {/* 3. Reviews Tab */}
            {activeTab === 'reviews' && (
              <div className="space-y-6 max-w-2xl">
                <div className="p-4 sm:p-6 rounded-2xl bg-gray-50 border border-gray-100 flex items-center gap-4 sm:gap-6 flex-wrap sm:flex-nowrap">
                  <div className="text-center sm:text-start w-full sm:w-auto">
                    <div className="text-4xl sm:text-5xl font-black text-gray-900">
                      {avgRating > 0 ? avgRating.toFixed(1) : "0.0"}
                    </div>
                    <div className="flex items-center justify-center sm:justify-start my-2">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-5 h-5 ${
                            i < Math.floor(avgRating)
                              ? "fill-amber-400 text-amber-400"
                              : "text-gray-300"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-gray-500">
                      {isAr ? `بناءً على ${reviewCount} تقييم` : `Based on ${reviewCount} reviews`}
                    </p>
                  </div>

                  <div className="flex-1 w-full border-t sm:border-t-0 sm:border-s sm:ps-6 pt-4 sm:pt-0 border-gray-200">
                    <p className="text-sm text-gray-700 font-medium text-center sm:text-start">
                      {reviewCount > 0
                        ? (isAr ? "آراء العملاء وتقييماتهم الإيجابية لهذا المنتج" : "Customer feedback and reviews for this product")
                        : (isAr ? "لا توجد تقييمات مكتوبة لهذا المنتج بعد. كن أول من يشارك تجربته!" : "No written reviews yet for this product. Be the first to share your experience!")}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 4. Shipping & Policies Tab */}
            {activeTab === 'shipping' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-6 max-w-4xl">
                <div className="p-4 sm:p-6 rounded-2xl bg-gray-50 border border-gray-100 space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-gray-800 text-white flex items-center justify-center mb-2 sm:mb-3">
                    <Truck className="w-5 h-5" />
                  </div>
                  <h4 className="text-base font-bold text-gray-900">
                    {isAr ? "سياسة الشحن والتوصيل" : "Shipping & Delivery"}
                  </h4>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {isAr
                      ? "يتم تجهيز كافة الطلبات بعناية فائقة وتوصيلها في أسرع وقت لضمان وصولها طازجة وبأعلى معايير الجودة."
                      : "All orders are carefully prepared and delivered swiftly to ensure maximum freshness and top quality."}
                  </p>
                </div>

                <div className="p-4 sm:p-6 rounded-2xl bg-gray-50 border border-gray-100 space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-secondary text-white flex items-center justify-center mb-2 sm:mb-3">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <h4 className="text-base font-bold text-gray-900">
                    {isAr ? "ضمان الرضا والجودة" : "Quality Guarantee"}
                  </h4>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {isAr
                      ? "نلتزم بتقديم أفضل تجربة طعام لعملائنا. في حال وجود أي ملاحظة على طلبك، فريق خدمة العملاء جاهز لخدمتك فوراً."
                      : "We are committed to delivering the finest dining experience. Our customer support is always ready to assist you."}
                  </p>
                </div>
              </div>
            )}

          </div>

        </div>

      </div>

      {/* Sticky Mobile Purchase Bar (Portaled to document.body to ensure true viewport fixed positioning across all devices) */}
      {isMounted && typeof document !== 'undefined' && createPortal(
        <div
          className="lg:hidden fixed inset-x-0 bottom-0 z-50 bg-white/95 backdrop-blur-md border-t border-gray-200 shadow-[0_-8px_25px_rgba(0,0,0,0.12)] px-3 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
          style={{ position: 'fixed', bottom: 0, left: 0, right: 0 }}
        >
          <div className="flex items-center gap-2.5 max-w-3xl mx-auto">
            <div className="flex flex-col leading-tight shrink-0 min-w-[84px]">
              <span className="text-[10px] text-gray-500">{isAr ? "السعر" : "Price"}</span>
              <span className="text-base font-black text-gray-900">
                {currentPrice.toLocaleString()} <span className="text-xs font-bold">{currency}</span>
              </span>
              {hasDiscount && (
                <span className="text-[10px] text-gray-400 line-through">
                  {regularPrice.toLocaleString()} {currency}
                </span>
              )}
            </div>

            <Button
              className="flex-1 h-12 px-2 text-sm font-bold bg-secondary hover:bg-secondary/90 text-white rounded-xl shadow-md transition-all active:scale-[0.98] cursor-pointer disabled:opacity-50"
              disabled={!isInStock || !isPurchasable || isAddingToCart}
              onClick={handleAddToCart}
            >
              {isAddingToCart ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <ShoppingCart className="w-4 h-4 me-1.5 shrink-0" />
                  <span className="truncate">{isAr ? "أضف للسلة" : "Add to Cart"}</span>
                </>
              )}
            </Button>

            <Button
              className="flex-1 h-12 px-2 text-sm font-bold bg-gray-800 hover:bg-gray-900 text-white rounded-xl shadow-md transition-all active:scale-[0.98] cursor-pointer disabled:opacity-50"
              disabled={!isInStock || !isPurchasable}
              onClick={handleBuyNow}
            >
              <CreditCard className="w-4 h-4 me-1.5 shrink-0" />
              <span className="truncate">{isAr ? "شراء الآن" : "Buy Now"}</span>
            </Button>
          </div>
        </div>,
        document.body
      )}
    </div>
  )
}