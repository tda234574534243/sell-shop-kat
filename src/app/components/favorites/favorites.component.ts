import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { StorageService } from '../../services/storage.service';
import { FavoritesService } from '../../services/favorites.service';
import { ProductCardComponent } from '../product-card/product-card.component';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [CommonModule, RouterModule, ProductCardComponent],
  template: `
    <div class="max-w-6xl mx-auto p-6">
      <h2 class="text-2xl font-bold mb-4">Sản phẩm yêu thích</h2>

      <div *ngIf="products.length === 0" class="text-slate-500">Bạn chưa có sản phẩm yêu thích nào.</div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
        <app-product-card *ngFor="let p of products" [product]="p"></app-product-card>
      </div>
    </div>
  `,
})
export class FavoritesComponent {
  products: any[] = [];

  constructor(private storage: StorageService, private fav: FavoritesService) {
    const favIds = this.fav.getFavorites();
    const all = this.storage.products();
    this.products = all.filter(p => favIds.includes(p.id)).map(p => ({
      id: p.id,
      name: p.name,
      price: p.price,
      image: p.imageUrl || `https://via.placeholder.com/200x150?text=${encodeURIComponent(p.name)}`,
      description: p.description,
      brand: p.brand,
      category: this.storage.categories().find(c => c.id === p.categoryId)?.name || '' ,
      specs: p.specs || { cpu: '', ram: '' }
    }));
  }
}
