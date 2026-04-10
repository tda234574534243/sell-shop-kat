import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Product } from '../../models/product';
import { CartService } from '../../services/cart.service';
import { StorageService } from '../../services/storage.service';
import { ImageStorageService } from '../../services/image-storage.service';
import { ProductSQL } from '../../models/product-sql';
import { formatVND } from '../../utils/format';
import { CommentsService } from '../../services/comments.service';
import { ProductComment } from '../../models/comment';
import { AuthService } from '../../services/auth.service';
import { FavoritesService } from '../../services/favorites.service';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="product-detail-page">
      <div class="breadcrumb">
        <span>Account</span> / <span>Gaming</span> / <span class="active">{{ product?.name }}</span>
      </div>

      <div *ngIf="product; else notFound" class="product-detail-container">
        <!-- Product Images & Info -->
        <div class="product-main">
          <div class="product-gallery">
            <div class="main-image">
              <img [src]="getDisplaySrc(selectedImage || product.image)" [alt]="product.name" />
            </div>
            <div class="thumbnail-images">
                  <img *ngFor="let img of (product.images || [product.image]); let i = index"
                    [src]="getDisplaySrc(img)"
                    [alt]="product.name + ' - ' + i"
                    [class.active]="selectedImage === img || (!selectedImage && i === 0)"
                    (click)="selectImage(img)" />
            </div>
          </div>

          <div class="product-info">
            <h1 class="product-title">{{ product.name }}</h1>

            <div class="product-rating">
              <div class="stars">
                <span *ngFor="let star of [1,2,3,4,5]" class="star" [class.filled]="star <= getAverageRating()">★</span>
              </div>
              <span class="rating-count">({{ reviewsCountDisplay }} reviews)</span>
              <span class="stock-status" [class.in-stock]="product.stock > 0" [class.out-of-stock]="product.stock <= 0">
                {{ product.stock > 0 ? 'In Stock' : 'Out of Stock' }}
              </span>
            </div>

            <div class="product-price">{{ format(product.priceEffective || product.price) }} <span *ngIf="product.oldPrice" class="text-sm text-gray-500 ml-2">{{ format(product.oldPrice) }}</span></div>

            <p class="product-description">{{ product.description }}</p>

            <div class="product-actions">
              <div class="quantity-selector">
                <button class="qty-btn" (click)="decreaseQty()" [disabled]="quantity <= 1">-</button>
                <span class="qty-value">{{ quantity }}</span>
                <button class="qty-btn" (click)="increaseQty()">+</button>
              </div>
              <button class="add-to-cart-btn" (click)="add(product)">Add To Cart</button>
              <button class="wishlist-btn" (click)="toggleFav()">{{ isFav() ? '♥' : '♡' }}</button>
              <button class="wish-find-btn" (click)="findSimilar()">Tìm sản phẩm tương tự</button>
            </div>

            <div class="product-meta">
              <div class="meta-item">
                <span class="meta-label">Free Delivery</span>
                <span class="meta-value">Enter your postal code for Delivery Availability</span>
              </div>
              <div class="meta-item">
                <span class="meta-label">Return Delivery</span>
                <span class="meta-value">Free 30 Days Delivery Returns. Details</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Product Details Tabs -->
        <div class="product-details-section">
          <div class="details-tabs">
            <button class="tab-btn" [class.active]="activeTab === 'description'" (click)="setActiveTab('description')">Description</button>
            <button class="tab-btn" [class.active]="activeTab === 'reviews'" (click)="setActiveTab('reviews')">Reviews ({{ reviewsCountDisplay }})</button>
          </div>

          <div class="tab-content">
            <div class="description-content" [style.display]="activeTab === 'description' ? 'block' : 'none'">
              <p>{{ product.description }}</p>
            </div>

            <div class="reviews-content" [style.display]="activeTab === 'reviews' ? 'block' : 'none'">
              <div class="review-form">
                <h3>Write a Review</h3>
                <div class="rating-input">
                  <label>Rating:</label>
                  <select [(ngModel)]="newRating">
                    <option *ngFor="let r of [5,4,3,2,1]" [value]="r">{{r}} Stars</option>
                  </select>
                </div>
                <textarea [(ngModel)]="newComment" placeholder="Write your review here..." rows="4"></textarea>
                <button class="submit-review-btn" (click)="addComment()">Submit Review</button>
              </div>

              <div class="reviews-list">
                <div *ngFor="let c of commentsToShow" class="review-item">
                  <div class="review-header">
                    <div class="reviewer-info">
                      <img [src]="avatarUrl(c.userId, c.userName)" class="reviewer-avatar" />
                      <div>
                        <div class="reviewer-name">{{ c.userName }}</div>
                        <div class="review-rating">
                          <span *ngFor="let star of [1,2,3,2,4,5]" class="star" [class.filled]="star <= c.rating">★</span>
                        </div>
                      </div>
                    </div>
                    <div class="review-meta">
                      <div class="review-date">{{ c.createdAt | date:'short' }}</div>
                      <div class="review-actions" *ngIf="canEdit(c) || canDelete(c) || canToggleHidden(c)">
                        <button *ngIf="canEdit(c)" class="action-btn" (click)="startEdit(c)">Edit</button>
                        <button *ngIf="canDelete(c)" class="action-btn danger" (click)="deleteComment(c)">Delete</button>
                        <button *ngIf="canToggleHidden(c)" class="action-btn" (click)="toggleHidden(c)">{{ c.hidden ? 'Unhide' : 'Hide' }}</button>
                      </div>
                    </div>
                  </div>

                  <div *ngIf="c.hidden" class="hidden-badge">This comment is hidden</div>

                  <div *ngIf="editingId === c.id" class="edit-block">
                    <div class="rating-input">
                      <label>Rating:</label>
                      <select [(ngModel)]="editRating">
                        <option *ngFor="let r of [5,4,3,2,1]" [value]="r">{{ r }} Stars</option>
                      </select>
                    </div>
                    <textarea [(ngModel)]="editText" rows="3"></textarea>
                    <div class="edit-actions">
                      <button class="action-btn" (click)="saveEdit(c)">Save</button>
                      <button class="action-btn cancel" (click)="cancelEdit()">Cancel</button>
                    </div>
                  </div>

                  <p class="review-text" *ngIf="editingId !== c.id">{{ c.comment }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Related Products -->
        <div class="related-products-section">
          <div class="section-header">
            <h2>Related Products</h2>
            <div class="nav-buttons">
              <button class="nav-btn">←</button>
              <button class="nav-btn">→</button>
            </div>
          </div>
          <div class="related-products-grid">
            <!-- Related products would go here -->
          </div>
        </div>
      </div>

      <ng-template #notFound>
        <div class="not-found-message">Product not found</div>
      </ng-template>
    </div>
  `,
  styles: [`
    .product-detail-page {
      max-width: 1220px;
      margin: 0 auto;
      padding: 80px 20px;
    }

    .breadcrumb {
      margin-bottom: 40px;
      font-size: 14px;
      color: #666;
    }

    .breadcrumb .active {
      color: #2f95f5;
      font-weight: 500;
    }

    .product-detail-container {
      display: flex;
      flex-direction: column;
      gap: 80px;
    }

    .product-main {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 40px;
      align-items: start;
    }

    .product-gallery {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .main-image {
      background: #f5f5f5;
      border-radius: 6px;
      overflow: hidden;
      aspect-ratio: 1;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .main-image img {
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
    }

    .thumbnail-images {
      display: flex;
      gap: 16px;
    }

    .thumbnail-images img {
      width: 80px;
      height: 80px;
      object-fit: cover;
      border-radius: 6px;
      cursor: pointer;
      opacity: 0.6;
      transition: opacity 0.3s ease;
    }

    .thumbnail-images img.active {
      opacity: 1;
      border: 2px solid #2f95f5;
    }

    .product-info {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .product-title {
      font-size: 24px;
      font-weight: 600;
      color: #111;
      margin: 0;
    }

    .product-rating {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .stars {
      display: flex;
      gap: 4px;
    }

    .star {
      color: #ddd;
      font-size: 16px;
    }

    .star.filled {
      color: #ffad33;
    }

    .rating-count {
      color: #666;
      font-size: 14px;
    }

    .stock-status {
      font-size: 14px;
      font-weight: 500;
    }

    .stock-status.in-stock {
      color: #00aa00;
    }

    .stock-status.out-of-stock {
      color: #ff4444;
    }

    .product-price {
      font-size: 24px;
      font-weight: 600;
      color: #2f95f5;
    }

    .product-description {
      color: #666;
      line-height: 1.6;
    }

    .product-actions {
      display: flex;
      align-items: center;
      gap: 16px;
      margin: 24px 0;
    }

    .quantity-selector {
      display: flex;
      align-items: center;
      border: 1px solid #ddd;
      border-radius: 6px;
    }

    .qty-btn {
      width: 40px;
      height: 40px;
      border: none;
      background: #f5f5f5;
      cursor: pointer;
      font-size: 18px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .qty-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .qty-value {
      width: 40px;
      text-align: center;
      font-weight: 500;
    }

    .add-to-cart-btn {
      background: #2f95f5;
      color: #fff;
      border: none;
      padding: 12px 24px;
      border-radius: 6px;
      font-size: 16px;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.3s ease;
    }

    .add-to-cart-btn:hover {
      background: #2563eb;
    }

    .wishlist-btn {
      width: 40px;
      height: 40px;
      border: 1px solid #ddd;
      background: #fff;
      border-radius: 6px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      transition: all 0.3s ease;
    }

    .wishlist-btn:hover {
      background: #f5f5f5;
    }

    .product-meta {
      display: flex;
      flex-direction: column;
      gap: 16px;
      padding-top: 24px;
      border-top: 1px solid #eee;
    }

    .meta-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .meta-label {
      font-weight: 500;
      color: #111;
    }

    .meta-value {
      color: #666;
      font-size: 14px;
    }

    .product-details-section {
      border-top: 1px solid #eee;
      padding-top: 40px;
    }

    .details-tabs {
      display: flex;
      gap: 24px;
      margin-bottom: 40px;
    }

    .tab-btn {
      background: none;
      border: none;
      padding: 12px 0;
      font-size: 16px;
      font-weight: 500;
      color: #666;
      cursor: pointer;
      border-bottom: 2px solid transparent;
      transition: all 0.3s ease;
    }

    .tab-btn.active {
      color: #2f95f5;
      border-bottom-color: #2f95f5;
    }

    .tab-content {
      color: #666;
      line-height: 1.6;
    }

    .specs-list {
      margin-top: 24px;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    .spec-item {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      border-bottom: 1px solid #f5f5f5;
    }

    .spec-label {
      font-weight: 500;
      color: #111;
    }

    .spec-value {
      color: #666;
    }

    .review-form {
      margin-bottom: 40px;
      padding: 24px;
      background: #f9f9f9;
      border-radius: 6px;
    }

    .review-form h3 {
      margin: 0 0 16px;
      color: #111;
    }

    .rating-input {
      margin-bottom: 16px;
    }

    .rating-input label {
      display: block;
      margin-bottom: 8px;
      font-weight: 500;
    }

    .rating-input select {
      padding: 8px;
      border: 1px solid #ddd;
      border-radius: 4px;
    }

    .review-form textarea {
      width: 100%;
      padding: 12px;
      border: 1px solid #ddd;
      border-radius: 4px;
      margin-bottom: 16px;
      resize: vertical;
    }

    .submit-review-btn {
      background: #2f95f5;
      color: #fff;
      border: none;
      padding: 12px 24px;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 500;
    }

    .reviews-list {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .review-item {
      padding: 24px;
      border: 1px solid #eee;
      border-radius: 6px;
    }

    .review-header {
      display: flex;
      justify-content: space-between;
      align-items: start;
      margin-bottom: 16px;
    }

    .reviewer-info {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .reviewer-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      object-fit: cover;
    }

    .reviewer-name {
      font-weight: 500;
      color: #111;
    }

    .review-rating {
      margin-top: 4px;
    }

    .review-date {
      color: #666;
      font-size: 14px;
    }

    .review-meta {
      display: flex;
      flex-direction: column;
      gap: 8px;
      align-items: flex-end;
    }

    .review-actions {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      justify-content: flex-end;
    }

    .action-btn {
      border: 1px solid #d1d5db;
      background: #fff;
      color: #111;
      padding: 6px 10px;
      border-radius: 6px;
      cursor: pointer;
      font-size: 13px;
      transition: background 0.2s ease, border-color 0.2s ease;
    }

    .action-btn:hover {
      background: #f1f5f9;
      border-color: #cbd5e1;
    }

    .action-btn.danger {
      border-color: #f87171;
      color: #b91c1c;
    }

    .action-btn.cancel {
      border-color: #cbd5e1;
      color: #334155;
    }

    .hidden-badge {
      display: inline-flex;
      padding: 6px 10px;
      background: #f8d7da;
      color: #842029;
      border: 1px solid #f5c2c7;
      border-radius: 999px;
      font-size: 12px;
      margin-bottom: 16px;
    }

    .edit-block {
      display: grid;
      gap: 12px;
      margin-bottom: 16px;
    }

    .edit-block textarea {
      width: 100%;
      min-height: 100px;
      padding: 12px;
      border: 1px solid #ddd;
      border-radius: 6px;
      resize: vertical;
    }

    .edit-actions {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
      justify-content: flex-end;
    }

    .review-text {
      color: #666;
      line-height: 1.6;
    }

    .related-products-section {
      border-top: 1px solid #eee;
      padding-top: 40px;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 40px;
    }

    .section-header h2 {
      font-size: 24px;
      font-weight: 600;
      color: #111;
      margin: 0;
    }

    .nav-buttons {
      display: flex;
      gap: 8px;
    }

    .nav-btn {
      width: 40px;
      height: 40px;
      border: 1px solid #ddd;
      background: #fff;
      border-radius: 6px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
    }

    .related-products-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
    }

    .not-found-message {
      text-align: center;
      font-size: 18px;
      color: #666;
      padding: 80px 0;
    }

    @media (max-width: 768px) {
      .product-main {
        grid-template-columns: 1fr;
        gap: 32px;
      }

      .product-detail-page {
        padding: 40px 20px;
      }

      .product-detail-container {
        gap: 40px;
      }

      .related-products-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }
  `]
})
export class ProductDetailComponent implements OnInit {
  product: Product | undefined;
  selectedImage: string | null = null;
  productId = '';
  resolvedImages = signal<Record<number, string>>({});
  comments: ProductComment[] = [];

  // form / local state
  newComment = '';
  newRating = 5;

  editingId: string | null = null;
  editText = '';
  editRating = 5;
  currentEditingComment: ProductComment | null = null;

  quantity = 1;
  activeTab = 'description';

  constructor(
    private route: ActivatedRoute,
    private cart: CartService,
    private storage: StorageService,
    private imageStore: ImageStorageService,
    private commentsSvc: CommentsService,
    private auth: AuthService,
    private fav: FavoritesService
  ) {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      (async () => {
        const list = await this.storage.getProductsWithCategory();
        const found = list.find((p: ProductSQL & { category: any }) => String(p.id) === String(id));
        if (found) {
          // compute effective sale price
          const now = Date.now();
          let activeSalePrice: number | undefined = undefined;
          if (found.saleEndsAt && new Date(found.saleEndsAt).getTime() > now) {
            if (found.salePrice && found.salePrice > 0) activeSalePrice = found.salePrice;
            else if (found.discountType && found.discountValue) {
              if (found.discountType === 'percent') activeSalePrice = Math.max(0, Math.round(found.price * (1 - (found.discountValue || 0) / 100)));
              else activeSalePrice = Math.max(0, Math.round(found.price - (found.discountValue || 0)));
            }
          }

          this.product = {
            id: String(found.id),
            name: found.name,
            price: found.price,
            // effective price when sale active
            priceEffective: activeSalePrice || found.salePrice || found.price,
            oldPrice: activeSalePrice && activeSalePrice < found.price ? found.price : undefined,
            description: found.description || '',
            category: found.category?.name || '',
            brand: found.brand || '',
            image: found.imageUrl || `https://via.placeholder.com/400x300?text=${encodeURIComponent(found.name)}`,
            images: Array.isArray(found.images) && found.images.length ? found.images : (found.imageUrl ? [found.imageUrl] : [`https://via.placeholder.com/400x300?text=${encodeURIComponent(found.name)}`]),
            stock: found.stock || 0,
            specs: {
              cpu: found.specs?.cpu || '',
              ram: found.specs?.ram || '',
              gpu: found.specs?.gpu || '',
              screen: found.specs?.screen || '',
            },
          };
          // set selected image to first available (resolve idb tokens if present)
          (async () => {
            try {
              const imgs = this.product?.images || [];
              const resolved: string[] = [];
              for (const it of imgs) {
                if (typeof it === 'string' && it.startsWith('idb://')) {
                  const id = Number(it.replace('idb://', ''));
                  const data = await this.imageStore.get(id);
                  if (data) {
                    resolved.push(data);
                    this.resolvedImages.update((m: Record<number, string>) => ({ ...m, [id]: data }));
                  }
                } else if (typeof it === 'string') {
                  resolved.push(it);
                }
              }
              if (resolved.length) this.product!.images = resolved;
              this.selectedImage = (this.product!.images && this.product!.images[0]) || this.product!.image || null;
            } catch (err) {
              this.selectedImage = (this.product!.images && this.product!.images[0]) || this.product!.image || null;
            }
          })();
          this.productId = String(found.id);
          await this.loadComments();
        }
      })();
    }
  }

  ngOnInit(): void {}

  getDisplaySrc(img?: string | null) {
    if (!img) return null;
    if (typeof img === 'string' && img.startsWith('idb://')) {
      const id = Number(String(img).replace('idb://',''));
      return this.resolvedImages()[id] || img;
    }
    return img;
  }

  get currentUser() {
    return this.auth.currentUser ? this.auth.currentUser() : null;
  }

  async loadComments() {
    if (!this.productId) return;
    this.comments = await this.commentsSvc.getAll(this.productId);
  }

  selectImage(img: string) {
    if (!img) return;
    if (img.startsWith('idb://')) {
      const id = Number(String(img).replace('idb://',''));
      const r = this.resolvedImages()[id];
      if (r) this.selectedImage = r;
      else {
        // attempt to fetch and set
        this.imageStore.get(id).then(d => { if (d) { this.resolvedImages.update((m: Record<number, string>) => ({ ...m, [id]: d })); this.selectedImage = d; } }).catch(() => { this.selectedImage = img; });
      }
    } else {
      this.selectedImage = img;
    }
  }

  get commentsToShow() {
    const cur = this.auth.currentUser ? this.auth.currentUser() : null;
    return this.comments.filter(c => {
      if (!c.hidden) return true;
      if (!cur) return false;
      if (cur.role === 'ADMIN') return true;
      if (cur.id === c.userId) return true;
      return false;
    });
  }

  get reviewsCountDisplay() {
    const cur = this.auth.currentUser ? this.auth.currentUser() : null;
    // count unique raters (users who provided a rating > 0)
    const visible = this.commentsToShow || [];
    const map = new Map<number, boolean>();
    for (const c of visible) {
      const r = Number(c.rating || 0);
      if (r > 0) map.set(Number(c.userId), true);
    }
    return map.size;
  }

  // Favorites helpers
  isFav() {
    if (!this.product) return false;
    const pid = Number(this.productId || this.product.id);
    return this.fav.isFavorite(pid);
  }

  toggleFav() {
    if (!this.product) return;
    const pid = Number(this.productId || this.product.id);
    this.fav.toggle(pid);
  }

  // Navigate to search with product name/category
  findSimilar() {
    if (!this.product) return;
    const q = encodeURIComponent(this.product.name || this.product.category || '');
    try { window.location.href = `/search?q=${q}`; } catch { }
  }

  get averageRating() {
    const list = this.commentsToShow || [];
    if (!list.length) return 0;
    // compute unique user ratings (one rating per user) using most recent rating
    const map = new Map<number, number>();
    for (const c of list) {
      const uid = Number(c.userId);
      const r = Number(c.rating || 0);
      if (r > 0 && !map.has(uid)) {
        map.set(uid, r);
      }
    }
    if (!map.size) return 0;
    const sum = Array.from(map.values()).reduce((s, v) => s + v, 0);
    return sum / map.size;
  }

  get averageRatingDisplay() {
    const list = this.commentsToShow || [];
    if (!list.length) return 'Chưa có đánh giá';
    return `${this.averageRating.toFixed(1)}★`;
  }

  isAdmin() {
    const cur = this.auth.currentUser ? this.auth.currentUser() : null;
    return cur && cur.role === 'ADMIN';
  }

  isOwner(c: ProductComment) {
    const cur = this.auth.currentUser ? this.auth.currentUser() : null;
    return cur && cur.id === c.userId;
  }

  canEdit(c: ProductComment) {
    const cur = this.auth.currentUser ? this.auth.currentUser() : null;
    return !!cur && (cur.role === 'ADMIN' || cur.id === c.userId);
  }

  canDelete(c: ProductComment) {
    return this.canEdit(c);
  }

  canToggleHidden(c: ProductComment) {
    const cur = this.auth.currentUser ? this.auth.currentUser() : null;
    if (!cur) return false;
    return cur.role === 'ADMIN' || cur.id === c.userId;
  }

  async addComment() {
    const cur = this.auth.currentUser ? this.auth.currentUser() : null;
    if (!cur) {
      alert('Vui lòng đăng nhập để bình luận');
      return;
    }
    if (!this.productId) return;
    // enforce one rating per user: if user already rated, new comments won't include a rating
    const ratingToSave = this.userHasRated(cur.id) ? 0 : Number(this.newRating);
    const payload = {
      productId: this.productId,
      userId: cur.id,
      userName: cur.email || 'Người dùng',
      rating: ratingToSave,
      comment: this.newComment || '',
      hidden: false,
    } as Omit<ProductComment, 'id' | 'createdAt' | 'editedAt'>;
    await this.commentsSvc.add(this.productId, payload as any);
    this.newComment = '';
    this.newRating = 5;
    await this.loadComments();
  }

  userHasRated(userId: number) {
    if (!userId) return false;
    return this.comments.some(c => c.userId === userId && Number(c.rating) > 0);
  }

  getUserRating(userId: number) {
    if (!userId) return 0;
    // prefer most recent comment with a rating (>0)
    const found = this.comments.find(c => c.userId === userId && Number(c.rating) > 0);
    return found ? Number(found.rating) : 0;
  }

  startEdit(c: ProductComment) {
    this.editingId = c.id;
    this.currentEditingComment = c;
    this.editText = c.comment;
    this.editRating = c.rating;
  }

  cancelEdit() {
    this.editingId = null;
    this.currentEditingComment = null;
    this.editText = '';
  }

  async saveEdit(c: ProductComment | null) {
    if (!c || !this.productId) return;
    await this.commentsSvc.update(this.productId, c.id, { comment: this.editText, rating: Number(this.editRating) } as any);
    this.cancelEdit();
    await this.loadComments();
  }

  async deleteComment(c: ProductComment) {
    if (!this.productId) return;
    if (!confirm('Xác nhận xóa bình luận này?')) return;
    await this.commentsSvc.remove(this.productId, c.id);
    await this.loadComments();
  }

  async toggleHidden(c: ProductComment) {
    if (!this.productId) return;
    await this.commentsSvc.update(this.productId, c.id, { hidden: !c.hidden } as any);
    await this.loadComments();
  }

  avatarUrl(userId: number, name: string) {
    // prefer stored avatar if user exists and has an avatar
    try {
      const users = this.storage.users ? this.storage.users() : [];
      const u = users.find((x: any) => x.id === userId);
      if (u && u.avatar) return u.avatar;
    } catch {}
    const n = name || 'User';
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(n)}&background=E5E7EB&color=111827&rounded=true&size=128`;
  }

  add(p: Product) { this.cart.add(p, this.quantity); }

  format(amount: number) { return formatVND(amount); }

  getAverageRating() {
    return Math.floor(this.averageRating);
  }

  setActiveTab(tab: string) {
    this.activeTab = tab;
  }

  // simplified selectImage removed; use resolved-aware `selectImage` above

  increaseQty() {
    this.quantity++;
  }

  decreaseQty() {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }
}
