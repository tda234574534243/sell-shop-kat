import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Product } from '../../models/product';
import { CartService } from '../../services/cart.service';
import { StorageService } from '../../services/storage.service';
import { ProductSQL } from '../../models/product-sql';
import { formatVND } from '../../utils/format';
import { CommentsService } from '../../services/comments.service';
import { ProductComment } from '../../models/comment';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="p-6 max-w-7xl mx-auto">
      <div *ngIf="product; else notFound" class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <!-- LEFT: media + reviews (col-7) -->
        <div class="lg:col-span-7 bg-white rounded-xl shadow p-6">
          <div class="w-full rounded overflow-hidden mb-6">
            <img [src]="product.image" alt="" class="w-full object-contain bg-gray-50 rounded" style="max-height:720px; width:100%;" />
          </div>

          <div class="border-t pt-6">
            <h3 class="font-semibold mb-4 text-slate-800">Đánh giá & Bình luận</h3>

            <div class="mb-6 p-4 bg-gray-50 rounded">
              <label class="text-sm font-medium">Đánh giá</label>
              <div class="mt-3">
                <ng-container *ngIf="currentUser; else anonRate">
                  <ng-container *ngIf="!userHasRated(currentUser.id); else alreadyRated">
                    <select [(ngModel)]="newRating" class="border rounded p-2 mr-3">
                      <option *ngFor="let r of [5,4,3,2,1]" [value]="r">{{r}} ★</option>
                    </select>
                  </ng-container>
                  <ng-template #alreadyRated>
                    <div class="text-sm text-slate-600">Bạn đã đánh giá: <span class="font-medium">{{ getUserRating(currentUser.id) }}★</span></div>
                  </ng-template>
                </ng-container>
                <ng-template #anonRate>
                  <div class="text-sm text-slate-500">Đăng nhập để đánh giá</div>
                </ng-template>
              </div>
              <div class="mt-3">
                <textarea [(ngModel)]="newComment" rows="6" class="w-full border rounded p-3 resize-y" placeholder="Viết bình luận..."></textarea>
              </div>
              <div class="mt-3 text-right">
                <button class="bg-indigo-600 text-white px-4 py-2 rounded-md w-36" (click)="addComment()">Gửi</button>
              </div>
            </div>

            <div class="space-y-4">
              <div *ngFor="let c of commentsToShow" class="p-4 bg-white rounded shadow-sm border">
                <div class="flex items-start gap-4">
                  <img [src]="avatarUrl(c.userId, c.userName)" class="w-12 h-12 rounded-full bg-gray-200 flex-shrink-0" alt="avatar" />
                  <div class="flex-1">
                    <div class="flex justify-between items-start">
                      <div>
                        <div class="font-medium text-slate-800">{{ c.userName }}</div>
                        <div class="text-xs text-slate-500">{{ c.rating }} ★ • {{ c.createdAt | date:'short' }} <span *ngIf="c.editedAt">• chỉnh sửa</span></div>
                      </div>
                      <div class="flex items-center gap-2 ml-4">
                        <div *ngIf="c.hidden" class="text-xs text-yellow-600">(Đã ẩn)</div>
                        <div class="flex gap-2 items-center whitespace-nowrap">
                          <button *ngIf="isOwner(c)" class="text-sm text-slate-600" (click)="startEdit(c)">Chỉnh sửa</button>
                          <button *ngIf="isOwner(c)" class="text-sm text-slate-600" (click)="deleteComment(c)">Xóa</button>
                          <button *ngIf="canToggleHidden(c)" class="text-sm text-slate-600" (click)="toggleHidden(c)">{{ c.hidden ? 'Bỏ ẩn' : 'Ẩn' }}</button>
                          <button *ngIf="isAdmin()" class="text-sm text-slate-600" (click)="startEdit(c)">Sửa (Admin)</button>
                        </div>
                      </div>
                    </div>

                    <div *ngIf="editingId !== c.id" class="text-sm text-slate-700 mt-3">{{ c.comment }}</div>

                    <div *ngIf="editingId === c.id" class="mt-3">
                      <select [(ngModel)]="editRating" class="border rounded p-2 mb-2">
                        <option *ngFor="let r of [5,4,3,2,1]" [value]="r">{{r}} ★</option>
                      </select>
                      <textarea [(ngModel)]="editText" rows="4" class="w-full border rounded p-2"></textarea>
                      <div class="flex gap-2 mt-3">
                        <button class="bg-indigo-600 text-white px-4 py-2 rounded-md" (click)="saveEdit(currentEditingComment)">Lưu</button>
                        <button class="border px-4 py-2 rounded-md" (click)="cancelEdit()">Hủy</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- RIGHT: purchase info (col-5) -->
        <aside class="lg:col-span-5 sticky top-24 bg-white rounded-xl shadow p-6">
          <div class="mb-4">
            <h1 class="text-2xl font-bold text-slate-800">{{ product.name }}</h1>
            <div class="text-sm text-slate-500 mt-1">
              {{ product.brand }} • {{ product.category }} • <span class="font-medium">{{ averageRatingDisplay }} • {{ reviewsCountDisplay }} đánh giá</span>
            </div>
          </div>

          <div class="text-3xl font-extrabold text-indigo-600 my-6">{{ format(product.price) }}</div>

          <div class="mb-6">
            <div class="text-sm text-slate-500 mb-2">Tình trạng</div>
            <div class="text-sm font-medium text-slate-800">{{ product.stock > 0 ? 'Còn hàng' : 'Hết hàng' }}</div>
          </div>

          <div class="flex flex-col gap-3 mb-4">
            <button class="bg-indigo-600 text-white px-4 py-3 rounded-md w-full text-center" (click)="add(product)">Thêm vào giỏ</button>
            <button class="border border-slate-200 px-4 py-3 rounded-md w-full text-center" (click)="goBack()">Quay lại</button>
          </div>

          <div class="text-xs text-slate-500">Giao hàng: từ 2-4 ngày</div>
        </aside>
      </div>

      <ng-template #notFound>
        <div class="text-center text-slate-300">Sản phẩm không tìm thấy.</div>
      </ng-template>
    </div>
  `,
})
export class ProductDetailComponent implements OnInit {
  product: Product | undefined;
  productId = '';
  comments: ProductComment[] = [];

  // form / local state
  newComment = '';
  newRating = 5;

  editingId: string | null = null;
  editText = '';
  editRating = 5;
  currentEditingComment: ProductComment | null = null;

  constructor(
    private route: ActivatedRoute,
    private cart: CartService,
    private storage: StorageService,
    private commentsSvc: CommentsService,
    private auth: AuthService
  ) {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      (async () => {
        const list = await this.storage.getProductsWithCategory();
        const found = list.find((p: ProductSQL & { category: any }) => String(p.id) === String(id));
        if (found) {
          this.product = {
            id: String(found.id),
            name: found.name,
            price: found.price,
            description: found.description || '',
            category: found.category?.name || '',
            brand: found.brand || '',
            image: found.imageUrl || `https://via.placeholder.com/400x300?text=${encodeURIComponent(found.name)}`,
            stock: found.stock || 0,
            specs: {
              cpu: found.specs?.cpu || '',
              ram: found.specs?.ram || '',
              gpu: found.specs?.gpu || '',
              screen: found.specs?.screen || '',
            },
          };
          this.productId = String(found.id);
          await this.loadComments();
        }
      })();
    }
  }

  ngOnInit(): void {}

  get currentUser() {
    return this.auth.currentUser ? this.auth.currentUser() : null;
  }

  async loadComments() {
    if (!this.productId) return;
    this.comments = await this.commentsSvc.getAll(this.productId);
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

  add(p: Product) { this.cart.add(p, 1); }

  format(amount: number) { return formatVND(amount); }

  goBack() { history.back(); }
}
