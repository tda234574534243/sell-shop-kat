import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { signal, computed } from '@angular/core';
import { MOCK_PRODUCTS } from '../../mocks/mock-products';
import { Product } from '../../models/product';
import { ProductCardComponent } from '../product-card/product-card.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, ProductCardComponent],
  template: `
    <div class="p-6">
      <div class="flex items-center justify-between mb-6">
        <div class="flex space-x-3">
          <select class="input" [(ngModel)]="selectedCategory()">
            <option [ngValue]="null">Tất cả danh mục</option>
            <option *ngFor="let c of categories" [value]="c">{{ c }}</option>
          </select>

          <select class="input" [(ngModel)]="selectedBrand()">
            <option [ngValue]="null">Tất cả thương hiệu</option>
            <option *ngFor="let b of brands" [value]="b">{{ b }}</option>
          </select>
        </div>
        <div>
          <input placeholder="Tìm kiếm sản phẩm..." class="input" [(ngModel)]="query()" />
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        <ng-container *ngFor="let product of filteredProducts()">
          <app-product-card [product]="product"></app-product-card>
        </ng-container>
      </div>
    </div>
  `,
})
export class HomeComponent {
  all = signal<Product[]>(MOCK_PRODUCTS);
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
