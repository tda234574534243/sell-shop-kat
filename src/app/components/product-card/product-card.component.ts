import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Product } from '../../models/product';
import { CartService } from '../../services/cart.service';
import { formatVND } from '../../utils/format';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-lg shadow p-4 flex flex-col">
      <img [src]="product.image" [alt]="product.name" class="w-full h-40 object-cover rounded" />
      <div class="mt-3 flex-1">
        <h3 class="text-sm font-semibold">{{ product.name }}</h3>
        <p class="text-xs text-gray-500 mt-1 line-clamp-2">{{ product.description }}</p>
      </div>
      <div class="mt-3 flex items-center justify-between">
        <div>
          <div class="text-lg font-bold text-primary">{{ format(product.price) }}</div>
          <div class="text-xs text-gray-500">{{ product.brand }} • {{ product.category }}</div>
        </div>
        <button (click)="addToCart()" class="btn btn-primary px-3 py-1 rounded">
          Thêm
        </button>
      </div>
      <div class="mt-3 text-xs text-gray-600">
        <span class="font-medium">Specs:</span>
        {{ product.specs.cpu }} • {{ product.specs.ram }}
      </div>
    </div>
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
