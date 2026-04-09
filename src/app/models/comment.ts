export interface ProductComment {
  id: string;
  productId: string;
  userId: number;
  userName: string;
  rating: number;
  comment: string;
  hidden?: boolean;
  createdAt: string;
  editedAt?: string;
}
