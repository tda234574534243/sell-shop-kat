import { Category } from './category';

export interface ProductSQL {
  id: number;
  name: string;
  description?: string;
  price: number;
  categoryId: number; // FK to Category.id
  brand?: string;
  imageUrl?: string;
  stock: number;
  specs?: { cpu?: string; ram?: string; gpu?: string; screen?: string };
  // Optional promotional fields for frontend display
  onSale?: boolean;
  salePrice?: number;
  saleEndsAt?: string; // ISO date string
  promoImage?: string;
  // support multiple image URLs
  images?: string[];
  // Discount management
  discountType?: 'percent' | 'fixed';
  discountValue?: number; // percent (0-100) or fixed VND amount
  saleStartsAt?: string; // ISO date string
}
