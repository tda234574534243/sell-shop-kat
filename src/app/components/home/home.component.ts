import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { signal, computed } from '@angular/core';
import { Product } from '../../models/product';
import { StorageService } from '../../services/storage.service';
import { ProductSQL } from '../../models/product-sql';
import { ProductCardComponent } from '../product-card/product-card.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, ProductCardComponent],
  template: `
    <div class="p-6 max-w-7xl mx-auto">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div class="flex items-center gap-3">
          <select class="input px-3 py-2 rounded-md border" [ngModel]="selectedCategory()" (ngModelChange)="selectedCategory.set($event)">
            <option [ngValue]="null">Tất cả danh mục</option>
            <option *ngFor="let c of categories()" [value]="c">{{ c }}</option>
          </select>

          <select class="input px-3 py-2 rounded-md border" [ngModel]="selectedBrand()" (ngModelChange)="selectedBrand.set($event)">
            <option [ngValue]="null">Tất cả thương hiệu</option>
            <option *ngFor="let b of brands()" [value]="b">{{ b }}</option>
          </select>
        </div>

        <div class="w-full md:w-1/3">
          <input placeholder="Tìm kiếm sản phẩm..." class="w-full px-3 py-2 rounded-full border shadow-sm" [ngModel]="query()" (ngModelChange)="query.set($event)" />
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        <ng-container *ngFor="let product of filteredProducts()">
          <app-product-card [product]="product"></app-product-card>
        </ng-container>
      </div>
    </div>
  `,
})
export class HomeComponent {
  all = signal<Product[]>([]);
  constructor(private storage: StorageService) {
    // load products from storage and map to public Product shape
    this.storage.getProductsWithCategory().then((list) => {
      const mapped: Product[] = list.map((p: ProductSQL & { category: any }) => ({
        id: String(p.id),
        name: p.name,
        price: p.price,
        description: p.description || '',
        category: p.category?.name || '',
        brand: p.brand || '',
        image: p.imageUrl || `https://via.placeholder.com/400x300?text=${encodeURIComponent(p.name)}`,
        stock: p.stock || 0,
        specs: {
          cpu: p.specs?.cpu || '',
          ram: p.specs?.ram || '',
          gpu: p.specs?.gpu || '',
          screen: p.specs?.screen || '',
        },
      }));
      this.all.set(mapped);
    }).catch(err => console.error('Failed loading products', err));
  }
  selectedCategory = signal<string | null>(null);
  selectedBrand = signal<string | null>(null);
  query = signal('');

  categories = computed(() => Array.from(new Set(this.all().map((p) => p.category))));
  brands = computed(() => Array.from(new Set(this.all().map((p) => p.brand))));

  filteredProducts = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.all().filter((p) => {
      if (this.selectedCategory() && p.category !== this.selectedCategory()) return false;
      if (this.selectedBrand() && p.brand !== this.selectedBrand()) return false;
      if (!q) return true;
      return p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
    });
  });
}
