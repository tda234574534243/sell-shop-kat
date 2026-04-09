import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from '../../services/cart.service';
import { formatVND } from '../../utils/format';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Voucher } from '../../models/voucher';
import { StorageService } from '../../services/storage.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-6 max-w-5xl mx-auto">
      <h2 class="text-2xl font-semibold mb-4 text-slate-800">Thanh toán</h2>

      <div *ngIf="cart.items().length === 0" class="text-sm text-slate-500">Giỏ hàng trống.</div>

      <div *ngIf="cart.items().length > 0" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 bg-white p-4 rounded-xl shadow">
          <!-- Stepper -->
          <div class="mb-4 flex gap-3 text-sm text-slate-500">
            <div [class.font-medium]="step()===1">1. Thông tin giao hàng</div>
            <div>›</div>
            <div [class.font-medium]="step()===2">2. Phương thức thanh toán</div>
            <div>›</div>
            <div [class.font-medium]="step()===3">3. Hoàn tất</div>
          </div>

          <div *ngIf="step()===1">
            <!-- Shipping Information Form -->
            <div class="mb-6 p-4 bg-slate-50 rounded-lg">
              <h3 class="text-lg font-medium text-slate-800 mb-4">Thông tin giao hàng</h3>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">First Name<span class="text-red-500">*</span></label>
                  <input type="text" [(ngModel)]="firstName" placeholder="Nhập tên" class="w-full px-3 py-2 border rounded-md" required />
                </div>
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">Company Name</label>
                  <input type="text" [(ngModel)]="companyName" placeholder="Nhập tên công ty (tùy chọn)" class="w-full px-3 py-2 border rounded-md" />
                </div>
                <div class="md:col-span-2">
                  <label class="block text-sm font-medium text-slate-700 mb-1">Street Address<span class="text-red-500">*</span></label>
                  <input type="text" [(ngModel)]="streetAddress" placeholder="Nhập địa chỉ đường phố" class="w-full px-3 py-2 border rounded-md" required />
                </div>
                <div class="md:col-span-2">
                  <label class="block text-sm font-medium text-slate-700 mb-1">Apartment, floor, etc. (optional)</label>
                  <input type="text" [(ngModel)]="apartment" placeholder="Nhập số nhà, tầng, phòng (tùy chọn)" class="w-full px-3 py-2 border rounded-md" />
                </div>
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">Town / City<span class="text-red-500">*</span></label>
                  <input type="text" [(ngModel)]="city" placeholder="Nhập thành phố/quận" class="w-full px-3 py-2 border rounded-md" required />
                </div>
                <div>
                  <label class="block text-sm font-medium text-slate-700 mb-1">Phone Number<span class="text-red-500">*</span></label>
                  <input type="tel" [(ngModel)]="phone" placeholder="Nhập số điện thoại" class="w-full px-3 py-2 border rounded-md" required />
                </div>
                <div class="md:col-span-2">
                  <label class="block text-sm font-medium text-slate-700 mb-1">Email Address<span class="text-red-500">*</span></label>
                  <input type="email" [(ngModel)]="email" placeholder="Nhập địa chỉ email" class="w-full px-3 py-2 border rounded-md" required />
                </div>
              </div>
            </div>

            <ul class="space-y-3 mb-4">
              <li *ngFor="let it of cart.items()" class="flex justify-between items-center">
                <div class="flex items-center gap-3">
                  <img [src]="it.product.image" class="w-12 h-12 object-cover rounded" />
                  <div>
                    <div class="font-medium text-slate-800">{{ it.product.name }}</div>
                    <div class="text-xs text-slate-500">Số lượng: {{ it.quantity }}</div>
                  </div>
                </div>
                <div class="text-right text-slate-800">{{ format(it.product.price * it.quantity) }}</div>
              </li>
            </ul>

            <div class="space-y-2 mb-4 text-sm text-slate-700">
              <div class="flex justify-between"><div>Subtotal</div><div>{{ format(cart.total()) }}</div></div>
              <div class="flex justify-between"><div>VAT (10%)</div><div>{{ format(cart.vat()) }}</div></div>
              <div class="flex justify-between font-bold text-slate-800"><div>Tổng (chưa ship)</div><div>{{ format(cart.finalTotal()) }}</div></div>
            </div>

            <!-- Voucher Section -->
            <div class="mb-4 p-3 bg-slate-50 rounded-lg">
              <div class="text-sm font-medium text-slate-700 mb-2">Mã giảm giá (Voucher)</div>
              <div class="flex gap-2">
                <input type="text" [(ngModel)]="voucherCode" placeholder="Nhập mã voucher" class="flex-1 px-3 py-2 border rounded-md text-sm" />
                <button type="button" class="px-4 py-2 bg-indigo-600 text-white rounded-md text-sm" (click)="applyVoucher()">Áp dụng</button>
              </div>
              <div *ngIf="appliedVoucher()" class="mt-2 text-sm text-green-600">
                Đã áp dụng: {{ appliedVoucher()!.code }} - Giảm {{ format(discountAmount()) }}
              </div>
              <div *ngIf="voucherError" class="mt-2 text-sm text-red-600">{{ voucherError }}</div>
            </div>

            <div class="flex gap-2">
              <button class="bg-indigo-600 text-white px-4 py-2 rounded-md" [disabled]="!isShippingFormValid()" (click)="step.set(2)">Tiếp tục</button>
              <button class="px-4 py-2 border rounded-md" (click)="cart.clear()">Xóa giỏ hàng</button>
            </div>
            <div *ngIf="!isShippingFormValid()" class="mt-2 text-sm text-red-600">
              Vui lòng điền đầy đủ thông tin giao hàng (các trường có dấu *)
            </div>
          </div>

          <div *ngIf="step()===2">
            <div class="space-y-3 mb-4">
              <div class="text-sm text-slate-700">Chọn phương thức thanh toán</div>
              <div class="flex items-center gap-4 mt-2">
                <label class="flex items-center gap-2"><input type="radio" name="pm" value="cod" [checked]="paymentMethod() === 'cod'" (change)="paymentMethod.set($any($event.target).value)" /> COD - Thanh toán khi nhận hàng</label>
                <label class="flex items-center gap-2"><input type="radio" name="pm" value="bank" [checked]="paymentMethod() === 'bank'" (change)="paymentMethod.set($any($event.target).value)" /> Chuyển khoản (VietQR)</label>
              </div>
            </div>

            <div class="flex gap-2">
              <button type="button" class="px-4 py-2 border rounded-md" (click)="step.set(1)">Quay lại</button>
              <button type="button" class="bg-indigo-600 text-white px-4 py-2 rounded-md" [class.opacity-60]="loading()" [disabled]="loading()" (click)="pay()">
                <svg *ngIf="loading()" class="animate-spin h-4 w-4 mr-2 inline" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path></svg>
                <span *ngIf="!loading()">Thanh toán</span>
                <span *ngIf="loading()">Đang xử lý...</span>
              </button>
            </div>
          </div>

          <div *ngIf="step()===3">
            <div class="mb-4">
              <div class="text-sm text-slate-500 mb-2">Tổng cuối cùng (đã VAT):</div>
              <div class="text-xl font-bold mb-2 text-slate-800">{{ format(finalTotalWithDiscount()) }}</div>
              <div class="text-sm text-slate-500">Phí ship: {{ format(shippingFee) }}</div>
              <div class="text-sm text-slate-500" *ngIf="discountAmount() > 0">Giảm giá: -{{ format(discountAmount()) }}</div>
            </div>

            <div class="mb-4" *ngIf="paymentMethod() === 'bank'">
              <div class="text-sm text-slate-700 mb-2">Quét mã VietQR để thanh toán</div>
              <img [src]="vietQrUrl" alt="VietQR" class="w-64 h-64 object-contain mx-auto" />
              <div class="text-xs text-slate-500 mt-2 text-center">Sau khi quét QR và thanh toán, nhấn "Hoàn tất" để nhận hóa đơn</div>
            </div>

            <div class="mb-4" *ngIf="paymentMethod() === 'cod'">
              <div class="text-sm text-slate-700 mb-2">Bạn đã chọn thanh toán khi nhận hàng (COD).</div>
              <div class="text-xs text-slate-500">Nhấn "Hoàn tất" để tạo đơn hàng và nhận hóa đơn</div>
            </div>

            <div class="flex gap-2">
              <button type="button" class="px-4 py-2 border rounded-md" (click)="step.set(2)">Quay lại</button>
              <button type="button" class="bg-indigo-600 text-white px-4 py-2 rounded-md" (click)="complete()">
                <span *ngIf="paymentMethod() === 'cod'">Hoàn tất đơn hàng</span>
                <span *ngIf="paymentMethod() === 'bank'">Xác nhận đã thanh toán</span>
              </button>
            </div>
          </div>
        </div>

        <aside class="bg-white p-4 rounded-xl shadow text-sm">
          <div class="mb-3 font-medium text-slate-800">Tóm tắt đơn hàng</div>
          <div class="space-y-2 mb-3">
            <div class="flex justify-between"><div>Subtotal</div><div>{{ format(cart.total()) }}</div></div>
            <div class="flex justify-between"><div>VAT</div><div>{{ format(cart.vat()) }}</div></div>
            <div class="flex justify-between font-bold"><div>Tổng</div><div>{{ format(cart.finalTotal()) }}</div></div>
            <div class="flex justify-between" *ngIf="discountAmount() > 0"><div>Giảm giá</div><div>-{{ format(discountAmount()) }}</div></div>
            <div class="flex justify-between"><div>Ship</div><div>{{ format(shippingFee) }}</div></div>
            <div class="flex justify-between font-semibold text-indigo-600"><div>Thanh toán</div><div>{{ format(finalTotalWithDiscount()) }}</div></div>
          </div>
        </aside>
      </div>
    </div>
  `,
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

  constructor(public cart: CartService, private router: Router, private storage: StorageService) {}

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

  pay() {
    console.log('pay() called, method=', this.paymentMethod());
    this.loading.set(true);

    // For COD, create invoice immediately
    if (this.paymentMethod() === 'cod') {
      setTimeout(async () => {
        await this.createInvoiceAndRedirect();
        this.loading.set(false);
      }, 1000);
    } else {
      // For bank transfer, just go to step 3
      setTimeout(() => {
        this.loading.set(false);
        // scroll to top smoothly
        try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch {}
        this.step.set(3);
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
