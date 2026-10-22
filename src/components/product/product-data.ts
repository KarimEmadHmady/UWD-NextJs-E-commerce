import type { CartItem } from '@/types/cart'
import type { Product as ApiProduct, CartProduct, Pricing, Stock, Reviews } from '@/types/product'

export interface Product extends Omit<ApiProduct, 'pricing' | 'stock' | 'reviews'> {
  price: number;
  originalPrice?: number;
  isNew?: boolean;
  isSale?: boolean;
  discount?: number;
  inStock: boolean;
  rating: number;
  reviews: number;
  pricing?: Pricing;
  stock?: Stock;
  rawReviews?: Reviews;
}

// Convert API product to UI product
export const convertApiProductToUI = (apiProduct: ApiProduct): Product => {
  const price = parseFloat(String(apiProduct.pricing?.price || '0'));
  const regularPrice = parseFloat(apiProduct.pricing?.regular_price || '0');
  const salePrice = apiProduct.pricing?.sale_price ? parseFloat(apiProduct.pricing.sale_price) : null;

  const isSale = !!apiProduct.pricing?.on_sale || (salePrice !== null && !isNaN(salePrice) && salePrice < regularPrice);
  const discount = isSale && regularPrice > 0
    ? Math.round(((regularPrice - (salePrice || price)) / regularPrice) * 100)
    : 0;

  const parsedRating = parseFloat(apiProduct.reviews?.average_rating || '0');
  const reviewCount = apiProduct.reviews?.review_count ?? apiProduct.reviews?.rating_count ?? 0;

  return {
    ...apiProduct,
    price: (salePrice !== null && !isNaN(salePrice) && salePrice > 0) ? salePrice : price,
    originalPrice: isSale && regularPrice > 0 ? regularPrice : undefined,
    isSale,
    discount,
    isNew: apiProduct.is_new,
    inStock: apiProduct.stock?.is_in_stock ?? (apiProduct.stock?.status === 'instock'),
    rating: !isNaN(parsedRating) ? parsedRating : 0,
    reviews: reviewCount,
    pricing: apiProduct.pricing,
    stock: apiProduct.stock,
    rawReviews: apiProduct.reviews,
    attributes: apiProduct.attributes || [],
    variations: apiProduct.variations || [],
  };
};

// Convert product for cart
// export const convertToCartProduct = (product: Product): CartItem => ({
//   id: product.id,
//   name: product.name,
//   price: product.price,
//   // description: product.description,
//   images: [product.image || '', ...(product.gallery || [])],
//   category: product.categories?.[0]?.name || 'General',
//   quantity: 1,
//   stock: product.inStock ? 10 : 0,
//   brand: 'Brand', // Default brand
//   tags: product.categories?.map((category) => category.name) || [],
//   rating: product.rating
// });

// Convert API product to CartProduct for wishlist
export const convertProductToCartProduct = (product: ApiProduct): CartProduct => ({
  id: product.id,
  name: product.name,
  description: product.description?.short || product.description?.full || '',
  price: parseFloat(String(product.pricing.price)),
  images: [product.images?.featured || '', ...(product.images?.gallery || [])],
  category: product.categories?.[0]?.name || 'General',
  rating: 4.5, // Default rating
  stock: product.stock?.quantity || 0,
  brand: 'Brand', // Default brand
  tags: product.categories?.map((category) => category.name) || [],
});

// Legacy products array for backward compatibility
export const products: Product[] = [
  {
    id: 1,
    name: "Chocolate BonBites",
    description: { short: "Soft chocolate bites", full: "Soft chocolate bites topped with rich creamy drizzle." },
    price: 120.00,
    originalPrice: 140.00,
    images: { featured: "/4-bites-choco-pecanbon.png", gallery: [] },
    rating: 4.9,
    reviews: 210,
    categories: [{ id: 1, name: "Cakes", slug: "cakes", image: "" }],
    isSale: true,
    discount: 14,
    inStock: true,
    slug: "chocolate-cake",
    permalink: "",
    is_new: false,
    is_favorite: false,
    sku: "",
    type: "",
    status: "",
    featured: false,
    dimensions: { length: "", width: "", height: "", weight: "" },
    shipping: { required_shipping: false, shipping_class: "", shipping_class_id: 0 },
    seo: { created_at: "", updated_at: "" },
    flags: { virtual: false, downloadable: false, purchasable: true, backorders_allowed: false },
  },

  {
    id: 2,
    name: "Strawberry Cream Rolls",
    description: { short: "Creamy strawberry rolls", full: "Fluffy rolls filled with smooth cream and strawberry glaze." },
    price: 135.00,
    images: { featured: "/caramel-pecanbon-bonbites.png", gallery: [] },
    rating: 4.8,
    reviews: 180,
    categories: [{ id: 1, name: "Cheesecakes", slug: "cheesecakes", image: "" }],
    isNew: true,
    inStock: true,
    slug: "strawberry-cheesecake",
    permalink: "",
    is_new: true,
    is_favorite: false,
    sku: "",
    type: "",
    status: "",
    featured: false,
    dimensions: { length: "", width: "", height: "", weight: "" },
    shipping: { required_shipping: false, shipping_class: "", shipping_class_id: 0 },
    seo: { created_at: "", updated_at: "" },
    flags: { virtual: false, downloadable: false, purchasable: true, backorders_allowed: false },
  },

  {
    id: 3,
    name: "Caramel Pecan Bites",
    description: { short: "Caramel pecan bites", full: "Warm bites topped with caramel sauce and crunchy pecans." },
    price: 90.00,
    originalPrice: 110.00,
    images: { featured: "/chillatta-caramel.png", gallery: [] },
    rating: 4.7,
    reviews: 156,
    categories: [{ id: 1, name: "Oriental", slug: "oriental", image: "" }],
    isSale: true,
    discount: 18,
    inStock: true,
    slug: "baklava",
    permalink: "",
    is_new: false,
    is_favorite: false,
    sku: "",
    type: "",
    status: "",
    featured: false,
    dimensions: { length: "", width: "", height: "", weight: "" },
    shipping: { required_shipping: false, shipping_class: "", shipping_class_id: 0 },
    seo: { created_at: "", updated_at: "" },
    flags: { virtual: false, downloadable: false, purchasable: true, backorders_allowed: false },
  },

  {
    id: 4,
    name: "Classic Cinnamon Roll",
    description: { short: "Classic cinnamon roll", full: "Freshly baked roll with signature cinnamon and creamy frosting." },
    price: 100.00,
    images: { featured: "/cinnabon-caramel-pecanbon-2pk.png", gallery: [] },
    rating: 4.6,
    reviews: 203,
    categories: [{ id: 1, name: "Oriental", slug: "oriental", image: "" }],
    inStock: false,
    slug: "kunafa",
    permalink: "",
    is_new: false,
    is_favorite: false,
    sku: "",
    type: "",
    status: "",
    featured: false,
    dimensions: { length: "", width: "", height: "", weight: "" },
    shipping: { required_shipping: false, shipping_class: "", shipping_class_id: 0 },
    seo: { created_at: "", updated_at: "" },
    flags: { virtual: false, downloadable: false, purchasable: true, backorders_allowed: false },
  },

  {
    id: 5,
    name: "Mini BonBites Box",
    description: { short: "Mini bites box", full: "Assorted mini bites with soft dough and sweet toppings." },
    price: 75.00,
    originalPrice: 90.00,
    images: { featured: "/cinnabon-caramel-pecanbon-4pk.png", gallery: [] },
    rating: 4.8,
    reviews: 78,
    categories: [{ id: 1, name: "Oriental", slug: "oriental", image: "" }],
    isSale: true,
    discount: 17,
    inStock: true,
    slug: "macarons-box-6",
    permalink: "",
    is_new: false,
    is_favorite: false,
    sku: "",
    type: "",
    status: "",
    featured: false,
    dimensions: { length: "", width: "", height: "", weight: "" },
    shipping: { required_shipping: false, shipping_class: "", shipping_class_id: 0 },
    seo: { created_at: "", updated_at: "" },
    flags: { virtual: false, downloadable: false, purchasable: true, backorders_allowed: false },
  },

  {
    id: 6,
    name: "Classic Cream Roll",
    description: { short: "Soft cream roll", full: "Soft roll layered with rich cream and signature flavor." },
    price: 110.00,
    images: { featured: "/classic-bites-4-pcs.png", gallery: [] },
    rating: 4.9,
    reviews: 45,
    categories: [{ id: 1, name: "Cakes", slug: "cakes", image: "" }],
    isNew: true,
    inStock: true,
    slug: "tiramisu",
    permalink: "",
    is_new: true,
    is_favorite: false,
    sku: "",
    type: "",
    status: "",
    featured: false,
    dimensions: { length: "", width: "", height: "", weight: "" },
    shipping: { required_shipping: false, shipping_class: "", shipping_class_id: 0 },
    seo: { created_at: "", updated_at: "" },
    flags: { virtual: false, downloadable: false, purchasable: true, backorders_allowed: false },
  },

  {
    id: 7,
    name: "Sweet Syrup Bites",
    description: { short: "Sweet syrup bites", full: "Golden baked bites soaked in sweet syrup and butter flavor." },
    price: 60.00,
    originalPrice: 75.00,
    images: { featured: "/cinnabon-classic-2pk.png", gallery: [] },
    rating: 4.5,
    reviews: 67,
    categories: [{ id: 1, name: "Oriental", slug: "oriental", image: "" }],
    isSale: true,
    discount: 20,
    inStock: true,
    slug: "basbousa",
    permalink: "",
    is_new: false,
    is_favorite: false,
    sku: "",
    type: "",
    status: "",
    featured: false,
    dimensions: { length: "", width: "", height: "", weight: "" },
    shipping: { required_shipping: false, shipping_class: "", shipping_class_id: 0 },
    seo: { created_at: "", updated_at: "" },
    flags: { virtual: false, downloadable: false, purchasable: true, backorders_allowed: false },
  },

  {
    id: 8,
    name: "Choco Chip Bites",
    description: { short: "Chocolate chip bites", full: "Warm soft bites filled with melted chocolate chips." },
    price: 55.00,
    images: { featured: "/combo-no-nuts-6pk.png", gallery: [] },
    rating: 4.4,
    reviews: 134,
    categories: [{ id: 1, name: "Cookies", slug: "cookies", image: "" }],
    inStock: true,
    slug: "chocolate-chip-cookies-box-8",
    permalink: "",
    is_new: false,
    is_favorite: false,
    sku: "",
    type: "",
    status: "",
    featured: false,
    dimensions: { length: "", width: "", height: "", weight: "" },
    shipping: { required_shipping: false, shipping_class: "", shipping_class_id: 0 },
    seo: { created_at: "", updated_at: "" },
    flags: { virtual: false, downloadable: false, purchasable: true, backorders_allowed: false },
  },
];
