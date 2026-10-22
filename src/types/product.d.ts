export interface ProductAttribute {
  id?: number;
  name: string;
  slug?: string;
  options?: string[];
  visible?: boolean;
  variation?: boolean;
  position?: number;
}

export interface ProductVariation {
  id: number;
  price?: string | number;
  regular_price?: string;
  sale_price?: string;
  is_in_stock?: boolean;
  attributes?: Record<string, string> | any[];
  image?: string;
  sku?: string;
  [key: string]: any;
}

export interface Product {
  id: number;
  is_new: boolean;
  is_favorite: boolean;
  name: string;
  slug: string;
  sku: string;
  type: string;
  status: string;
  featured: boolean;
  permalink: string;
  pricing: Pricing;
  stock: Stock;
  dimensions: Dimensions;
  shipping: Shipping;
  images: Images;
  categories: Category[];
  reviews: Reviews;
  description: Description;
  seo: Seo;
  flags: Flags;
  attributes?: ProductAttribute[];
  variations?: ProductVariation[];
}

export interface Pricing {
  price: string;
  regular_price: string;
  sale_price: string;
  price_html: string;
  on_sale: boolean;
  currency: string;
  tax_status: string;
  tax_class: string;
  taxable: boolean;
}

export interface Stock {
  status: string;
  quantity: number | null;
  manage_stock: boolean;
  backorders: string;
  sold_individually: boolean;
  low_stock_amount: string;
  is_in_stock: boolean;
}

export interface Dimensions {
  length: string;
  width: string;
  height: string;
  weight: string;
}

export interface Shipping {
  required_shipping: boolean;
  shipping_class: string;
  shipping_class_id: number;
}

export interface Images {
  featured: string;
  gallery: string[];
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  image: string;
}

export interface Reviews {
  average_rating: string;
  rating_count: number;
  review_count: number;
}

export interface Description {
  short: string;
  full: string;
}

export interface Seo {
  created_at: string;
  updated_at: string;
}

export interface Flags {
  virtual: boolean;
  downloadable: boolean;
  purchasable: boolean;
  backorders_allowed: boolean;
}

export interface ProductsResponse {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
  products: Product[];
}

// Interface for cart and wishlist compatibility
export interface CartProduct {
  id: number;
  name: string;
  description: string;
  price: number;
  images: string[];
  category: string;
  rating: number;
  stock: number;
  brand: string;
  tags: string[];
  quantity?: number;
}

// Legacy interface for backward compatibility
export interface LegacyProduct {
  id: number;
  name: string;
  description: string;
  price: number;
  images: string[];
  category: string;
  rating: number;
  stock: number;
  brand: string;
  tags: string[];
} 