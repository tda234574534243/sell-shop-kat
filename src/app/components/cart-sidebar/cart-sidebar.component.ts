import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { UiService } from '../../services/ui.service';
import { CartService } from '../../services/cart.service';
import { ImageStorageService } from '../../services/image-storage.service';
import { formatVND } from '../../utils/format';

@Component({
  selector: 'app-cart-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <aside class="fixed inset-y-0 right-0 w-96 bg-white shadow-lg transform transition-transform z-40"
           [class.translate-x-full]="!ui.cartOpen()">
      <div class="p-4 flex items-center justify-between border-b">
        <h3 class="text-lg font-semibold">Giỏ hàng</h3>
        <div class="flex items-center gap-2">
          <button class="px-3 py-1 rounded" (click)="ui.closeCart()">Đóng</button>
        </div>
      </div>

      <div class="p-4 h-[calc(100vh-80px)] overflow-y-auto">
        <div *ngIf="cart.items().length === 0" class="text-sm text-gray-500">Không có sản phẩm trong giỏ.</div>

        <div *ngFor="let it of cart.items()" class="flex items-center gap-3 mb-4 border-b pb-3">
          <img [src]="resolveToken(it.product.image) || ''" class="w-16 h-12 object-cover rounded" alt="" />
          <div class="flex-1">
            <div class="text-sm font-medium">{{ it.product.name }}</div>
            <div class="text-xs text-gray-500">{{ format(it.product.price) }}</div>
            <div class="mt-2 flex items-center gap-2">
              <button class="px-2 py-1 border rounded" (click)="decrement(it.product.id, it.quantity)">-</button>
              <div class="px-3">{{ it.quantity }}</div>
              <button class="px-2 py-1 border rounded" (click)="increment(it.product.id, it.quantity, it.product.stock)">+</button>
              <button class="ml-3 text-sm text-red-500" (click)="cart.remove(it.product.id)">Xóa</button>
            </div>
          </div>
        </div>
      </div>

      <div class="p-4 border-t">
        <div class="flex justify-between items-center mb-3">
          <div class="font-medium">Tổng</div>
          <div class="font-bold text-lg">{{ format(cart.total()) }}</div>
        </div>
        <div class="flex gap-2">
          <a routerLink="/checkout" (click)="ui.closeCart()" class="btn btn-primary w-full text-center">Thanh toán</a>
        </div>
      </div>
    </aside>
  `,
})
export class CartSidebarComponent {
  resolvedImages: Record<number, string> = {};

  constructor(public ui: UiService, public cart: CartService, private imageStore: ImageStorageService) {
    setInterval(() => this.resolveCartImages(), 1500);
  }

  private resolveCartImages() {
    try {
      for (const it of this.cart.items()) {
        const img = (it.product as any).image || (it.product as any).imageUrl;
        if (typeof img === 'string' && img.startsWith('idb://')) {
          const id = Number(String(img).replace('idb://',''));
          if (id && !this.resolvedImages[id]) {
            this.imageStore.get(id).then(d => { if (d) this.resolvedImages[id] = d; }).catch(() => {});
          }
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

  increment(productId: string, qty: number, stock: number) {
    this.cart.updateQuantity(productId, Math.min(stock, qty + 1));
  }

  decrement(productId: string, qty: number) {
    this.cart.updateQuantity(productId, Math.max(1, qty - 1));
  }

  format(amount: number) {
    return formatVND(amount);
  }
}
