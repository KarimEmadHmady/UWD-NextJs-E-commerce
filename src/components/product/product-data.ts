import type { CartItem } from '@/types/cart'
import type { Product as ApiProduct, CartProduct } from '@/types/product'

export interface Product extends Omit<ApiProduct, 'price' | 'regular_price' | 'sale_price' | 'stock_quantity' | 'stock_status'> {
  price: number;
  originalPrice?: number;
  isNew?: boolean;
  isSale?: boolean;
  discount?: number;
  inStock: boolean;
  rating: number;
  reviews: number;
}

// Convert API product to UI product
export const convertApiProductToUI = (apiProduct: ApiProduct): Product => {
  const price = parseFloat(String(apiProduct.price));
  const regularPrice = parseFloat(apiProduct.regular_price || '0');
  const salePrice = apiProduct.sale_price ? parseFloat(apiProduct.sale_price) : null;
  
  const isSale = !!salePrice && salePrice < regularPrice;
  const discount = isSale ? Math.round(((regularPrice - salePrice) / regularPrice) * 100) : 0;
  
  return {
    ...apiProduct,
    price: salePrice || price,
    originalPrice: isSale ? regularPrice : undefined,
    isSale,
    discount,
    inStock: apiProduct.stock_status === 'instock',
    rating: 4.5, // Default rating since API doesn't provide it
    reviews: Math.floor(Math.random() * 200) + 10, // Random reviews for now
  };
};

// Convert product for cart
export const convertToCartProduct = (product: Product): CartItem => ({
  id: product.id,
  name: product.name,
  price: product.price,
  description: product.description,
  images: [product.image || '', ...(product.gallery || [])],
  category: product.categories?.[0]?.name || 'General',
  quantity: 1,
  stock: product.inStock ? 10 : 0,
  brand: 'Brand', // Default brand
  tags: product.categories?.map((category) => category.name) || [],
  rating: product.rating
});

// Convert API product to CartProduct for wishlist
export const convertProductToCartProduct = (product: ApiProduct): CartProduct => ({
  id: product.id,
  name: product.name,
  description: product.description,
  price: parseFloat(String(product.price)),
  images: [product.image || '', ...(product.gallery || [])],
  category: product.categories?.[0]?.name || 'General',
  rating: 4.5, // Default rating
  stock: product.stock_quantity || 0,
  brand: 'Brand', // Default brand
  tags: product.categories?.map((category) => category.name) || [],
});

// Legacy products array for backward compatibility
export const products: Product[] = [
  {
    id: 1,
    name: "Chocolate BonBites",
    description: "Soft chocolate bites topped with rich creamy drizzle.",
    short_description: "Soft chocolate bites",

    price: 120.00,
    originalPrice: 140.00,
    image: "/4-bites-choco-pecanbon.png",
    rating: 4.9,
    reviews: 210,
    categories: [{ id: 1, name: "Cakes" }],
    isSale: true,
    discount: 14,
    inStock: true,
    slug: "chocolate-cake",
    gallery: [],
    permalink: "",
  },

  {
    id: 2,
    name: "Strawberry Cream Rolls",
    description: "Fluffy rolls filled with smooth cream and strawberry glaze.",
    short_description: "Creamy strawberry rolls",

    price: 135.00,
    image: "/caramel-pecanbon-bonbites.png",
    rating: 4.8,
    reviews: 180,
    categories: [{ id: 1, name: "Cheesecakes" }],
    isNew: true,
    inStock: true,
    slug: "strawberry-cheesecake",
    gallery: [],
    permalink: "",
  },

  {
    id: 3,
    name: "Caramel Pecan Bites",
    description: "Warm bites topped with caramel sauce and crunchy pecans.",
    short_description: "Caramel pecan bites",

    price: 90.00,
    originalPrice: 110.00,
    image: "/chillatta-caramel.png",
    rating: 4.7,
    reviews: 156,
    categories: [{ id: 1, name: "Oriental" }],
    isSale: true,
    discount: 18,
    inStock: true,
    slug: "baklava",
    gallery: [],
    permalink: "",
  },

  {
    id: 4,
    name: "Classic Cinnamon Roll",
    description: "Freshly baked roll with signature cinnamon and creamy frosting.",
    short_description: "Classic cinnamon roll",

    price: 100.00,
    image: "/cinnabon-caramel-pecanbon-2pk.png",
    rating: 4.6,
    reviews: 203,
    categories: [{ id: 1, name: "Oriental" }],
    inStock: false,
    slug: "kunafa",
    gallery: [],
    permalink: "",
  },

  {
    id: 5,
    name: "Mini BonBites Box",
    description: "Assorted mini bites with soft dough and sweet toppings.",
    short_description: "Mini bites box",

    price: 75.00,
    originalPrice: 90.00,
    image: "/cinnabon-caramel-pecanbon-4pk.png",
    rating: 4.8,
    reviews: 78,
    categories: [{ id: 1, name: "Pastries" }],
    isSale: true,
    discount: 17,
    inStock: true,
    slug: "macarons-box-6",
    gallery: [],
    permalink: "",
  },

  {
    id: 6,
    name: "Classic Cream Roll",
    description: "Soft roll layered with rich cream and signature flavor.",
    short_description: "Soft cream roll",

    price: 110.00,
    image: "/classic-bites-4-pcs.png",
    rating: 4.9,
    reviews: 45,
    categories: [{ id: 1, name: "Cakes" }],
    isNew: true,
    inStock: true,
    slug: "tiramisu",
    gallery: [],
    permalink: "",
  },

  {
    id: 7,
    name: "Sweet Syrup Bites",
    description: "Golden baked bites soaked in sweet syrup and butter flavor.",
    short_description: "Sweet syrup bites",

    price: 60.00,
    originalPrice: 75.00,
    image: "/cinnabon-classic-2pk.png",
    rating: 4.5,
    reviews: 67,
    categories: [{ id: 1, name: "Oriental" }],
    isSale: true,
    discount: 20,
    inStock: true,
    slug: "basbousa",
    gallery: [],
    permalink: "",
  },

  {
    id: 8,
    name: "Choco Chip Bites",
    description: "Warm soft bites filled with melted chocolate chips.",
    short_description: "Chocolate chip bites",

    price: 55.00,
    image: "/combo-no-nuts-6pk.png",
    rating: 4.4,
    reviews: 134,
    categories: [{ id: 1, name: "Cookies" }],
    inStock: true,
    slug: "chocolate-chip-cookies-box-8",
    gallery: [],
    permalink: "",
  },
];
