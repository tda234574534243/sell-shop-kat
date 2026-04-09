import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { MOCK_PRODUCTS } from '../../mocks/mock-products';
import { ProductCardComponent } from '../product-card/product-card.component';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule, ProductCardComponent],
  template: `
    <div class="p-6">
      <h2 class="text-xl font-semibold mb-4">Kết quả tìm kiếm cho "{{ query() }}"</h2>
      <div *ngIf="results.length === 0" class="text-slate-400">Không có kết quả.</div>
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        <ng-container *ngFor="let p of results">
          <app-product-card [product]="p"></app-product-card>
        </ng-container>
      </div>
    </div>
  `,
})
export class SearchComponent {
  query = signal('');
  results: any[] = [];

  constructor(private route: ActivatedRoute) {
    this.route.queryParamMap.subscribe(m => {
      const q = (m.get('q') || '').trim();
      this.query.set(q);
      this.updateResults();
    });
  }

  updateResults() {
    const q = this.query().toLowerCase();
    if (!q) { this.results = MOCK_PRODUCTS.slice(); return; }
    this.results = MOCK_PRODUCTS.filter(p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
  }
}
