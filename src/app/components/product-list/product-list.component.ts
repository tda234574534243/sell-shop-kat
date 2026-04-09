import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { computed } from '@angular/core';
import { StorageService } from '../../services/storage.service';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <section class="product-list-page">
      <div class="page-header">
        <h2>All Products</h2>
        <p>Explore our complete collection of premium tech gear.</p>
      </div>

      <div class="product-grid four-cols">
        <div
          class="product-card"
          *ngFor="let product of allProducts(); let i = index"
          [routerLink]="['/product', product.id]"
        >
          <div class="product-image-box">
            <div class="product-actions">
              <span>♡</span>
              <span>👁</span>
            </div>

            <div class="product-badge">
              <img [src]="product.image" [alt]="product.name">
            </div>
          </div>

          <h4>{{ product.name }}</h4>

          <p class="price-row">
            <span class="new-price">{{ product.price }}</span>
            <span class="old-price" *ngIf="product.oldPrice">{{ product.oldPrice }}</span>
          </p>

          <p class="rating-row">★★★★★ <span>{{ product.rating }}</span></p>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .product-list-page {
      max-width: 1220px;
      margin: 0 auto;
      padding: 40px 20px;
    }

    .page-header {
      text-align: center;
      margin-bottom: 40px;
    }

    .page-header h2 {
      font-size: 32px;
      font-weight: 700;
      color: #111;
      margin: 0 0 8px;
    }

    .page-header p {
      color: #666;
      font-size: 16px;
      margin: 0;
    }

    .product-grid {
      display: grid;
      gap: 20px;
    }

    .four-cols {
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    }

    .product-card {
      background: #fff;
      border-radius: 6px;
      overflow: hidden;
      cursor: pointer;
      transition: all 0.3s ease;
      border: 1px solid #f5f5f5;
    }

    .product-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
    }

    .product-image-box {
      position: relative;
      height: 200px;
      background: #f9f9f9;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }

    .product-actions {
      position: absolute;
      top: 12px;
      right: 12px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .product-actions span {
      width: 32px;
      height: 32px;
      background: #fff;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .product-actions span:hover {
      background: #2f95f5;
      color: #fff;
    }

    .product-badge {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .product-badge img {
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
    }

    .product-card h4 {
      font-size: 16px;
      font-weight: 500;
      color: #111;
      margin: 12px 16px 8px;
    }

    .price-row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin: 0 16px 8px;
    }

    .new-price {
      font-size: 18px;
      font-weight: 600;
      color: #2f95f5;
    }

    .old-price {
      font-size: 14px;
      color: #999;
      text-decoration: line-through;
    }

    .rating-row {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 0 16px 16px;
      font-size: 14px;
      color: #ffa500;
    }

    .rating-row span {
      color: #666;
    }
  `]
})
export class ProductListComponent {
  constructor(private storage: StorageService) {}

  // Transform ProductSQL to display format
  private transformProduct(product: any) {
    const category = this.storage.categories().find(c => c.id === product.categoryId);
    return {
      id: product.id,
      name: product.name,
      price: `$${product.price / 1000000 * 100}`, // Convert VND to USD approximation
      oldPrice: product.price > 1000000 ? `$${(product.price * 1.2) / 1000000 * 100}` : undefined,
      rating: `(${Math.floor(Math.random() * 100) + 20})`,
      image: product.imageUrl || `https://via.placeholder.com/200x150/000000/FFFFFF?text=${encodeURIComponent(product.name)}`,
      description: product.description || '',
      category: category?.name || 'Unknown',
      brand: product.brand || 'Unknown',
      stock: product.stock,
      specs: product.specs || { cpu: '', ram: '', gpu: '', screen: '' }
    };
  }

  // Computed signal for all products
  allProducts = computed(() => this.storage.products().map(p => this.transformProduct(p)));
}