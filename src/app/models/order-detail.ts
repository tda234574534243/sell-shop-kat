export interface OrderDetail {
  id: number;
  orderId: number; // FK to Order.id
  productId: number; // FK to Product.id
  quantity: number;
  price: number; // unit price at time of order
}
