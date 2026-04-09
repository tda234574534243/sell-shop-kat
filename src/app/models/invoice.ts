export interface InvoiceItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
}

export interface Invoice {
  id: number;
  orderId?: number;
  userId: number;
  userEmail?: string;
  // Shipping information
  firstName: string;
  companyName?: string;
  streetAddress: string;
  apartment?: string;
  city: string;
  phone: string;
  email: string;
  items: InvoiceItem[];
  subtotal: number;
  vat: number;
  shipping: number;
  discount?: number;
  voucherCode?: string | null;
  total: number;
  createdAt: string;
}
