import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Product } from '../../models/product';
import { CartService } from '../../services/cart.service';
import { formatVND } from '../../utils/format';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <article class="bg-white rounded-xl shadow-md hover:shadow-lg transform hover:-translate-y-1 transition p-4 flex flex-col">
      <a [routerLink]="['/product', product.id]" class="relative block overflow-hidden rounded-md">
        <div class="w-full h-48 bg-gray-100 flex items-center justify-center">
          <img [src]="product.image" [alt]="product.name" class="w-full h-48 object-cover" />
        </div>
        <span *ngIf="$any(product).stock === 0" class="absolute top-2 left-2 bg-red-600 text-white text-xs px-2 py-0.5 rounded">Hết hàng</span>
        <span *ngIf="$any(product).onSale" class="absolute top-2 right-2 bg-amber-500 text-white text-xs px-2 py-0.5 rounded">Giảm</span>
      </a>

      <div class="mt-3 flex-1 flex flex-col">
        <h3 class="text-sm font-semibold text-slate-800 line-clamp-2">{{ product.name }}</h3>
        <p class="text-xs text-slate-500 mt-1 line-clamp-2">{{ product.description }}</p>

        <div class="mt-3 flex items-center justify-between gap-4">
          <div>
            <div class="text-lg font-bold text-indigo-600">{{ format(product.price) }}</div>
            <div class="text-xs text-slate-400">{{ product.brand }} • {{ product.category }}</div>
          </div>

          <div class="flex items-center gap-2">
            <button (click)="addToCart()" class="bg-indigo-600 text-white px-3 py-1.5 rounded-md text-sm hover:bg-indigo-700">Thêm</button>
            <a [routerLink]="['/product', product.id]" class="text-sm text-slate-600 hover:text-slate-800">Chi tiết</a>
          </div>
        </div>

        <div class="mt-3 text-xs text-slate-500">
          <span class="font-medium">Specs:</span>
          {{ product.specs.cpu }} • {{ product.specs.ram }}
        </div>
      </div>
    </article>
  `,
})
export class ProductCardComponent {
  @Input() product!: Product;

  constructor(private cart: CartService) {}

  addToCart() {
    this.cart.add(this.product, 1);
  }

  format(amount: number) {
    return formatVND(amount);
  }
}
