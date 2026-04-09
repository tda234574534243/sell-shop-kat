export interface Voucher {
  id: number;
  code: string;
  type: 'percent' | 'fixed';
  amount: number;
  quantity: number;
  used: number;
  validFrom: string;
  validTo: string;
  description?: string;
  createdAt: string;
}
