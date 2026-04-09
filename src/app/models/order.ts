export interface Order {
  id: number;
  userId: number; // FK to User.id
  total: number;
  vat: number;
  shipping: number;
  status: 'pending' | 'paid' | 'shipped' | 'cancelled';
  createdAt: string;
}
