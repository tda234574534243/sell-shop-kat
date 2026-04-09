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
}
