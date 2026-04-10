import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from '../../services/cart.service';
import { formatVND } from '../../utils/format';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Voucher } from '../../models/voucher';
import { StorageService } from '../../services/storage.service';
import { ImageStorageService } from '../../services/image-storage.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="checkout-page">
      <div class="breadcrumb">
        <span>Home</span> / <span class="active">Checkout</span>
      </div>

      <div class="checkout-container">
        <!-- Billing Details -->
        <div class="billing-section">
          <h2 class="section-title">Billing Details</h2>

          <form class="billing-form">
            <div class="form-row">
              <div class="form-group">
                <label for="firstName">First Name*</label>
                <input type="text" id="firstName" [(ngModel)]="firstName" name="firstName" class="form-input" />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="companyName">Company Name</label>
                <input type="text" id="companyName" [(ngModel)]="companyName" name="companyName" class="form-input" />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="streetAddress">Street Address*</label>
                <input type="text" id="streetAddress" [(ngModel)]="streetAddress" name="streetAddress" class="form-input" />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="apartment">Apartment, floor, etc. (optional)</label>
                <input type="text" id="apartment" [(ngModel)]="apartment" name="apartment" class="form-input" />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="city">Town/City*</label>
                <input type="text" id="city" [(ngModel)]="city" name="city" class="form-input" />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="phone">Phone Number*</label>
                <input type="tel" id="phone" [(ngModel)]="phone" name="phone" class="form-input" />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="email">Email Address*</label>
                <input type="email" id="email" [(ngModel)]="email" name="email" class="form-input" />
              </div>
            </div>
          </form>
        </div>

        <!-- Order Summary -->
        <div class="order-section">
          <div class="order-items">
                <div *ngFor="let item of cart.items()" class="order-item">
              <div class="item-info">
                <img [src]="resolveToken(item.product.image) || ''" [alt]="item.product.name" class="item-image" />
                <div class="item-details">
                  <h4 class="item-name">{{ item.product.name }}</h4>
                  <p class="item-quantity">Qty: {{ item.quantity }}</p>
                </div>
              </div>
              <div class="item-price">{{ format(item.product.price * item.quantity) }}</div>
            </div>
          </div>

          <div class="order-totals">
            <div class="total-row">
              <span>Subtotal:</span>
              <span>{{ format(cart.total()) }}</span>
            </div>
            <div class="total-row">
              <span>Shipping:</span>
              <span>{{ format(shippingFee) }}</span>
            </div>
            <div class="total-row">
              <span>Tax:</span>
              <span>{{ format(cart.vat()) }}</span>
            </div>
            <div class="total-row total">
              <span>Total:</span>
              <span>{{ format(finalTotalWithDiscount()) }}</span>
            </div>
          </div>

          <!-- Payment Method -->
          <div class="payment-method">
            <h3 class="payment-title">Payment Method</h3>
            <div class="payment-options">
              <label class="payment-option">
                <input type="radio" name="payment" value="bank" [checked]="paymentMethod() === 'bank'" (change)="paymentMethod.set('bank')" />
                <span class="checkmark"></span>
                Bank Transfer
              </label>
              <label class="payment-option">
                <input type="radio" name="payment" value="cod" [checked]="paymentMethod() === 'cod'" (change)="paymentMethod.set('cod')" />
                <span class="checkmark"></span>
                Cash on Delivery
              </label>
            </div>
          </div>

          <!-- Voucher Section -->
          <div class="voucher-section">
            <div class="voucher-input">
              <input type="text" [(ngModel)]="voucherCode" placeholder="Enter voucher code" class="voucher-field" />
              <button type="button" class="apply-voucher-btn" (click)="applyVoucher()">Apply</button>
            </div>
            <div *ngIf="appliedVoucher()" class="voucher-applied">
              Voucher applied: {{ appliedVoucher()!.code }} - {{ format(discountAmount()) }} off
            </div>
            <div *ngIf="voucherError" class="voucher-error">{{ voucherError }}</div>
          </div>

          <button type="button" class="place-order-btn" (click)="pay()">Place Order</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .checkout-page {
      max-width: 1220px;
      margin: 0 auto;
      padding: 80px 20px;
    }

    .breadcrumb {
      margin-bottom: 40px;
      font-size: 14px;
      color: #666;
    }

    .breadcrumb .active {
      color: #2f95f5;
      font-weight: 500;
    }

    .checkout-container {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 80px;
      align-items: start;
    }

    .billing-section {
      background: #fff;
      padding: 40px;
      border-radius: 6px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    }

    .section-title {
      font-size: 36px;
      font-weight: 500;
      color: #111;
      margin: 0 0 32px;
    }

    .billing-form {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .form-row {
      display: flex;
      flex-direction: column;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .form-group label {
      font-size: 16px;
      font-weight: 500;
      color: #111;
    }

    .form-input {
      padding: 16px;
      border: 1px solid #ddd;
      border-radius: 6px;
      font-size: 16px;
      outline: none;
      transition: border-color 0.3s ease;
    }

    .form-input:focus {
      border-color: #2f95f5;
    }

    .order-section {
      background: #fff;
      padding: 32px;
      border-radius: 6px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
      display: flex;
      flex-direction: column;
      gap: 32px;
    }

    .order-items {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .order-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 24px;
      border-bottom: 1px solid #f5f5f5;
    }

    .order-item:last-child {
      border-bottom: none;
      padding-bottom: 0;
    }

    .item-info {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .item-image {
      width: 54px;
      height: 54px;
      object-fit: cover;
      border-radius: 6px;
    }

    .item-details {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .item-name {
      font-size: 16px;
      font-weight: 500;
      color: #111;
      margin: 0;
    }

    .item-quantity {
      font-size: 14px;
      color: #666;
      margin: 0;
    }

    .item-price {
      font-size: 16px;
      font-weight: 500;
      color: #111;
    }

    .order-totals {
      display: flex;
      flex-direction: column;
      gap: 16px;
      padding: 24px 0;
      border-top: 1px solid #f5f5f5;
      border-bottom: 1px solid #f5f5f5;
    }

    .total-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .total-row.total {
      font-size: 18px;
      font-weight: 600;
      color: #2f95f5;
    }

    .payment-method {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .payment-title {
      font-size: 20px;
      font-weight: 500;
      color: #111;
      margin: 0;
    }

    .payment-options {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .payment-option {
      display: flex;
      align-items: center;
      gap: 12px;
      cursor: pointer;
      font-size: 16px;
      color: #111;
    }

    .payment-option input[type="radio"] {
      display: none;
    }

    .checkmark {
      width: 20px;
      height: 20px;
      border: 2px solid #ddd;
      border-radius: 50%;
      position: relative;
      transition: all 0.3s ease;
    }

    .payment-option input[type="radio"]:checked + .checkmark {
      border-color: #2f95f5;
      background: #2f95f5;
    }

    .payment-option input[type="radio"]:checked + .checkmark::after {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 6px;
      height: 6px;
      background: #fff;
      border-radius: 50%;
    }

    .voucher-section {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .voucher-input {
      display: flex;
      gap: 12px;
    }

    .voucher-field {
      flex: 1;
      padding: 12px 16px;
      border: 1px solid #ddd;
      border-radius: 6px;
      font-size: 14px;
      outline: none;
    }

    .apply-voucher-btn {
      padding: 12px 24px;
      background: #000;
      color: #fff;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-size: 14px;
      font-weight: 500;
      transition: background 0.3s ease;
    }

    .apply-voucher-btn:hover {
      background: #333;
    }

    .voucher-applied {
      color: #00aa00;
      font-size: 14px;
    }

    .voucher-error {
      color: #ff4444;
      font-size: 14px;
    }

    .place-order-btn {
      width: 100%;
      padding: 16px;
      background: #2f95f5;
      color: #fff;
      border: none;
      border-radius: 6px;
      font-size: 16px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .place-order-btn:hover {
      background: #2563eb;
      transform: translateY(-2px);
    }

    @media (max-width: 768px) {
      .checkout-container {
        grid-template-columns: 1fr;
        gap: 40px;
      }

      .billing-section {
        padding: 24px;
      }

      .section-title {
        font-size: 28px;
      }
    }
  `],

})
export class CheckoutComponent {
  step = signal(1);
  // Shipping information
  firstName = '';
  companyName = '';
  streetAddress = '';
  apartment = '';
  city = '';
  phone = '';
  email = '';
  // Legacy phone field (keeping for backward compatibility)
  name = '';
  shippingFee = 30000;
  paymentMethod = signal<'cod' | 'bank'>('cod');
  loading = signal(false);
  voucherCode = '';
  appliedVoucher = signal<Voucher | null>(null);
  discountAmount = signal(0);
  voucherError = '';
  resolvedImages: Record<number, string> = {};

  constructor(public cart: CartService, private router: Router, private storage: StorageService, private toast: ToastService, private imageStore: ImageStorageService) {
    setInterval(() => this.resolveOrderImages(), 1500);
  }

  private resolveOrderImages() {
    try {
      for (const it of this.cart.items()) {
        const img = (it.product as any).image || (it.product as any).imageUrl;
        if (typeof img === 'string' && img.startsWith('idb://')) {
          const id = Number(String(img).replace('idb://',''));
          if (id && !this.resolvedImages[id]) this.imageStore.get(id).then(d => { if (d) this.resolvedImages[id] = d; }).catch(() => {});
        }
      }
    } catch (e) {}
  }

  resolveToken(token: any): string | null {
    try {
      if (!token) return null;
      if (typeof token === 'string' && token.startsWith('idb://')) {
        const id = Number(String(token).replace('idb://', ''));
        return this.resolvedImages[id] || null;
      }
      return String(token);
    } catch (e) { return null; }
  }

  format(amount: number) {
    return formatVND(amount);
  }

  isPhoneValid(v: string) {
    return /^(?:\+84|0)(?:3|5|7|8|9)\d{8}$/.test(v.trim());
  }

  isShippingFormValid(): boolean {
    return !!(
      this.firstName.trim() &&
      this.streetAddress.trim() &&
      this.city.trim() &&
      this.phone.trim() &&
      this.email.trim() &&
      this.isPhoneValid(this.phone) &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email.trim())
    );
  }

  finalTotalWithDiscount(): number {
    return this.cart.finalTotal() + this.shippingFee - this.discountAmount();
  }

  applyVoucher() {
    if (!this.voucherCode.trim()) {
      this.voucherError = 'Vui lòng nhập mã voucher';
      return;
    }

    const vouchers = this.storage.vouchers();
    const voucher = vouchers.find(v => v.code.toLowerCase() === this.voucherCode.trim().toLowerCase());

    if (!voucher) {
      this.voucherError = 'Mã voucher không tồn tại';
      return;
    }

    const now = new Date();
    const validFrom = new Date(voucher.validFrom);
    const validTo = new Date(voucher.validTo);

    if (now < validFrom || now > validTo) {
      this.voucherError = 'Mã voucher đã hết hạn hoặc chưa đến thời gian sử dụng';
      return;
    }

    if (voucher.used >= voucher.quantity) {
      this.voucherError = 'Mã voucher đã được sử dụng hết';
      return;
    }

    // Calculate discount
    let discount = 0;
    if (voucher.type === 'percent') {
      discount = Math.round(this.cart.finalTotal() * voucher.amount / 100);
    } else {
      discount = voucher.amount;
    }

    // Ensure discount doesn't exceed total
    discount = Math.min(discount, this.cart.finalTotal());

    this.appliedVoucher.set(voucher);
    this.discountAmount.set(discount);
    this.voucherError = '';
  }

  get vietQrUrl(): string {
    const amount = Math.round(this.finalTotalWithDiscount());
    const addInfo = encodeURIComponent(`Thanh toán ${this.name || 'khách hàng'}`);
    return `https://img.vietqr.io/image/970422-123456789-compact.jpg?amount=${amount}&addInfo=${addInfo}`;
  }

  checkStockAvailability(): { available: boolean; message?: string } {
    const products = this.storage.products();
    for (const item of this.cart.items()) {
      const productId = Number(item.product.id);
      const product = products.find(p => p.id === productId);
      if (!product) {
        return { available: false, message: `Sản phẩm ${item.product.name} không tồn tại` };
      }
      if (product.stock <= 0) {
        return { available: false, message: `Sản phẩm ${item.product.name} đã hết hàng` };
      }
      if (product.stock < item.quantity) {
        return { available: false, message: `Sản phẩm ${item.product.name} chỉ còn ${product.stock} sản phẩm trong kho` };
      }
    }
    return { available: true };
  }

  pay() {
    console.log('Placing order, method=', this.paymentMethod());

    // Validate required fields
    if (!this.firstName || !this.streetAddress || !this.city || !this.phone || !this.email) {
      alert('Please fill in all required fields');
      return;
    }

    // Check stock availability
    const stockCheck = this.checkStockAvailability();
    if (!stockCheck.available) {
      this.toast.show(stockCheck.message || 'Không thể đặt hàng do hết hàng', 5000);
      return;
    }

    this.loading.set(true);

    // For COD, create invoice immediately
    if (this.paymentMethod() === 'cod') {
      setTimeout(async () => {
        await this.createInvoiceAndRedirect();
        this.loading.set(false);
      }, 1000);
    } else {
      // For bank transfer, show QR code (but for demo, just create invoice)
      setTimeout(async () => {
        await this.createInvoiceAndRedirect();
        this.loading.set(false);
      }, 1000);
    }
  }

  async complete() {
    console.log('Completing bank transfer payment');
    await this.createInvoiceAndRedirect();
  }

  async createInvoiceAndRedirect() {
    console.log('Creating invoice and redirecting');

    // show success modal via SweetAlert2 if available
    try {
      // @ts-ignore
      if ((window as any).Swal) {
        // show loading modal then success
        // @ts-ignore
        await (window as any).Swal.fire({
          title: 'Đang xử lý',
          html: 'Vui lòng chờ...',
          didOpen: () => { (window as any).Swal.showLoading(); },
          timer: 900,
          showConfirmButton: false,
        });
        // then success
        // @ts-ignore
        await (window as any).Swal.fire({ icon: 'success', title: 'Đặt hàng thành công!', text: 'Cảm ơn bạn đã mua hàng.' });
      } else {
        alert('Đặt hàng thành công!');
      }
    } catch (e) { alert('Đặt hàng thành công!'); }

    // create invoice record and save to localStorage
    try {
      const user = JSON.parse(sessionStorage.getItem('currentUser') || 'null');
      const items = this.cart.items().map(i => ({ productId: Number(i.product.id), name: i.product.name, price: i.product.price, quantity: i.quantity }));
      const subtotal = Math.round(this.cart.total());
      const vat = Math.round(this.cart.vat());
      const shipping = this.shippingFee;
      const discount = this.discountAmount();
      const total = Math.round(this.finalTotalWithDiscount());

      const raw = localStorage.getItem('ts_invoices');
      const arr = raw ? JSON.parse(raw) : [];
      const nextId = arr.length ? Math.max(...arr.map((x: any) => x.id)) + 1 : 1;
      const invoice = {
        id: nextId,
        orderId: null,
        userId: user ? user.id : 0,
        userEmail: user ? user.email : this.email,
        // Shipping information
        firstName: this.firstName,
        companyName: this.companyName,
        streetAddress: this.streetAddress,
        apartment: this.apartment,
        city: this.city,
        phone: this.phone,
        email: this.email,
        items,
        subtotal,
        vat,
        shipping,
        discount,
        voucherCode: this.appliedVoucher()?.code || null,
        total,
        createdAt: new Date().toISOString(),
      };
      arr.push(invoice);
      localStorage.setItem('ts_invoices', JSON.stringify(arr));
      console.log('Invoice created successfully:', invoice);

      // Update voucher usage if applied
      if (this.appliedVoucher()) {
        const voucher = { ...this.appliedVoucher()! };
        voucher.used += 1;
        await this.storage.save('ts_vouchers' as any, voucher);
        console.log('Voucher usage updated:', voucher.code);
      }

      // Update product stock
      const products = this.storage.products();
      for (const item of this.cart.items()) {
        const productId = Number(item.product.id);
        const productIndex = products.findIndex(p => p.id === productId);
        if (productIndex !== -1) {
          products[productIndex].stock -= item.quantity;
          console.log(`Updated stock for ${products[productIndex].name}: ${products[productIndex].stock} remaining`);
        }
      }
      localStorage.setItem('ts_products', JSON.stringify(products));
      this.storage.products.set(products);

      // clear cart and local cart storage
      this.cart.clear();
      try { localStorage.removeItem('cart_v1'); } catch {}

      // redirect to invoice page
      const url = `/invoice/${invoice.id}`;
      console.log('Navigating to invoice URL:', url);
      this.router.navigate(['/invoice', invoice.id]);

    } catch (e) {
      console.error('Failed to create invoice:', e);
      alert('Có lỗi khi tạo hóa đơn, nhưng đơn hàng đã được lưu.');
    }
  }
}
