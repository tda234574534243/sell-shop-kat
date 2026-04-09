import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UiService } from '../../services/ui.service';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="bg-white shadow-sm">
      <div class="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
        <div class="flex items-center gap-3">
          <div class="text-2xl font-bold">E-Shop</div>
        </div>

        <div class="flex-1">
          <input
            placeholder="Tìm sản phẩm, thương hiệu..."
            class="w-full rounded border px-3 py-2 text-sm"
          />
        </div>

        <div class="flex items-center gap-4">
          <button (click)="ui.toggleCart()" class="relative p-2 hover:bg-gray-100 rounded">
            <!-- simple cart icon -->
            <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 13L6 19a2 2 0 002 2h8a2 2 0 002-2l-1-6" />
            </svg>

            <span class="absolute -top-1 -right-1 bg-red-500 text-white rounded-full text-xs px-1.5" @if="cart.totalQuantity() > 0">{{ cart.totalQuantity() }}</span>
          </button>
        </div>
      </div>
    </header>
  `,
})
export class HeaderComponent {
  constructor(public ui: UiService, public cart: CartService) {}
}
