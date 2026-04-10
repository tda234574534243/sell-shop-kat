import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Product } from '../../models/product';
import { ImageStorageService } from '../../services/image-storage.service';
import { OnChanges, SimpleChanges } from '@angular/core';
import { CartService } from '../../services/cart.service';
import { FavoritesService } from '../../services/favorites.service';
import { formatVND } from '../../utils/format';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <article class="bg-white rounded-xl shadow-md hover:shadow-lg transform hover:-translate-y-1 transition p-4 flex flex-col">
      <a [routerLink]="['/product', product.id]" class="relative block overflow-hidden rounded-md">
        <div class="w-full h-48 bg-gray-100 flex items-center justify-center">
          <img [src]="displayedImage || product.image" [alt]="product.name" class="w-full h-48 object-cover" />
        </div>
        <span *ngIf="$any(product).stock === 0" class="absolute top-2 left-2 bg-red-600 text-white text-xs px-2 py-0.5 rounded">Hết hàng</span>
        <span *ngIf="$any(product).onSale" class="absolute top-2 right-2 bg-amber-500 text-white text-xs px-2 py-0.5 rounded">Giảm</span>
      </a>

      <div class="mt-3 flex-1 flex flex-col">
        <h3 class="text-sm font-semibold text-slate-800 line-clamp-2">{{ product.name }}</h3>
        <p class="text-xs text-slate-500 mt-1 line-clamp-2">{{ product.description }}</p>

        <div class="mt-3 flex items-center justify-between gap-4">
          <div>
            <div class="text-lg font-bold text-indigo-600">{{ format(product.priceEffective || product.price) }}</div>
            <div class="text-xs text-slate-400">
              <span *ngIf="product.oldPrice" class="text-sm text-gray-500 mr-2">{{ format(product.oldPrice) }}</span>
              {{ product.brand }} • {{ product.category }}
            </div>
          </div>

          <div class="flex items-center gap-2">
            <button (click)="addToCart()" class="bg-indigo-600 text-white px-3 py-1.5 rounded-md text-sm hover:bg-indigo-700">Thêm</button>
            <a [routerLink]="['/product', product.id]" class="text-sm text-slate-600 hover:text-slate-800">Chi tiết</a>
            <button (click)="toggleFav($event)" class="text-slate-600 hover:text-red-500" aria-label="Yêu thích">
              <span *ngIf="isFav(); else notFav">♥</span>
              <ng-template #notFav>♡</ng-template>
            </button>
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
export class ProductCardComponent implements OnChanges {
  @Input() product!: Product;
  displayedImage: string | null = null;

  constructor(private cart: CartService, private fav: FavoritesService, private imageStore: ImageStorageService) {}

  async ngOnChanges(changes: SimpleChanges) {
    if (changes['product'] && this.product) {
      await this.resolveImage();
    }
  }

  private async resolveImage() {
    try {
      const img = (this.product as any).image || (this.product as any).imageUrl;
      if (typeof img === 'string' && img.startsWith('idb://')) {
        const id = Number(img.replace('idb://', ''));
        const data = await this.imageStore.get(id);
        if (data) this.displayedImage = data;
        else this.displayedImage = img;
      } else {
        this.displayedImage = img || null;
      }
    } catch (e) { this.displayedImage = (this.product as any).image || null; }
  }

  addToCart() {
    this.cart.add(this.product, 1);
  }

  format(amount: number) {
    return formatVND(amount);
  }

  isFav() {
    const pid = Number((this.product as any).id);
    return this.fav.isFavorite(Number.isNaN(pid) ? (this.product as any).id : pid);
  }

  toggleFav(e?: Event) {
    if (e) e.stopPropagation();
    const pid = Number((this.product as any).id);
    this.fav.toggle(Number.isNaN(pid) ? (this.product as any).id : pid);
  }
}
