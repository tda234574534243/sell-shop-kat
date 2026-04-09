import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from '../../services/cart.service';
import { formatVND } from '../../utils/format';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-6 max-w-3xl mx-auto">
      <h2 class="text-2xl font-semibold mb-4">Thanh toán</h2>

      <div *ngIf="(cart.items().length === 0)">
        Giỏ hàng trống.
      </div>

      <div *ngIf="(cart.items().length > 0)">
        <ul class="space-y-3 mb-4">
          <li *ngFor="let it of cart.items()" class="flex justify-between">
            <div>
              <div class="font-medium">{{ it.product.name }}</div>
              <div class="text-xs text-gray-500">Số lượng: {{ it.quantity }}</div>
            </div>
            <div class="text-right">
              <div>{{ format(it.product.price * it.quantity) }}</div>
            </div>
          </li>
        </ul>

        <div class="flex justify-between items-center mb-4">
          <div class="text-lg font-bold">Tổng</div>
          <div class="text-xl font-extrabold">{{ format(cart.total()) }}</div>
        </div>

        <div class="mb-4">
          <div class="text-sm text-gray-600 mb-2">VietQR (mã tĩnh demo dựa trên tổng tiền)</div>
          <img [src]="vietQrUrl" alt="VietQR" class="w-64 h-64 object-contain" />
        </div>

        <div class="flex space-x-2">
          <button class="btn btn-primary" (click)="confirm()">Xác nhận thanh toán</button>
          <button class="btn" (click)="cart.clear()">Xóa giỏ hàng</button>
        </div>
      </div>
    </div>
  `,
})
export class CheckoutComponent {
  constructor(public cart: CartService) {}

  format(amount: number) {
    return formatVND(amount);
  }

  get vietQrUrl(): string {
    // Provided API format: https://img.vietqr.io/image/970422-123456789-compact.jpg?amount=xxx&addInfo=xxx
    const amount = Math.round(this.cart.total());
    const addInfo = encodeURIComponent('Thanh toán đơn hàng điện tử');
    return `https://img.vietqr.io/image/970422-123456789-compact.jpg?amount=${amount}&addInfo=${addInfo}`;
  }

  confirm() {
    // simple placeholder: in real app call backend / Firebase here
    alert('Thanh toán giả lập thành công.');
    this.cart.clear();
  }
}
