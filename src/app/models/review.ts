export interface Review {
  id: number;
  productId: number;
  userId?: number;
  rating: number; // 1-5
  comment?: string;
  createdAt?: string;
}
