import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StorageService } from '../../services/storage.service';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-4">
      <div class="mb-4 text-2xl font-semibold text-slate-100">Products Management</div>
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-xl font-semibold">Products</h3>
        <button class="bg-indigo-600 text-white px-3 py-1 rounded" (click)="startAdd()">Thêm sản phẩm</button>
      </div>

      <div *ngIf="(storage.products() || []).length === 0" class="text-sm text-slate-400 mb-4">No products.</div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
        <div *ngFor="let p of storage.products()" class="p-3 bg-white rounded shadow">
          <div class="flex justify-between items-start">
            <div>
              <div class="font-medium text-slate-800">{{ p.name }}</div>
              <div class="text-sm text-slate-400">ID: {{ p.id }} • Category: {{ p.categoryId }}</div>
              <div class="text-sm text-slate-500 mt-2">{{ p.description }}</div>
            </div>
            <div class="text-right">
              <div class="font-semibold text-indigo-600 mb-2">{{ p.price | number }}</div>
              <div class="flex flex-col gap-2">
                <button class="px-3 py-1 border rounded text-sm" (click)="edit(p)">Sửa</button>
                <button class="px-3 py-1 bg-red-600 text-white rounded text-sm" (click)="remove(p)">Xóa</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div *ngIf="editing() || adding()" class="bg-white p-4 rounded shadow">
        <h4 class="font-semibold mb-3">{{ adding() ? 'Thêm sản phẩm' : 'Sửa sản phẩm' }}</h4>
        <form (submit)="save($event)" class="grid grid-cols-1 gap-3">
          <label class="text-sm text-slate-600">Tiêu đề</label>
          <input class="border px-3 py-2 rounded" [(ngModel)]="model.name" name="name" placeholder="Tên sản phẩm" required />

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="text-sm text-slate-600">Giá (VND)</label>
              <input class="border px-3 py-2 rounded w-full" [(ngModel)]="model.price" name="price" type="number" placeholder="Giá" required />
            </div>
            <div>
              <label class="text-sm text-slate-600">Số lượng tồn</label>
              <input class="border px-3 py-2 rounded w-full" [(ngModel)]="model.stock" name="stock" type="number" placeholder="Stock" />
            </div>
          </div>

          <label class="text-sm text-slate-600">Danh mục</label>
          <select class="border px-3 py-2 rounded" [(ngModel)]="model.categoryId" name="categoryId">
            <option *ngFor="let c of storage.categories()" [ngValue]="c.id">{{ c.name }}</option>
          </select>

          <label class="text-sm text-slate-600">Mô tả ngắn</label>
          <textarea class="border px-3 py-2 rounded" [(ngModel)]="model.description" name="description" placeholder="Mô tả"></textarea>

          <div>
            <label class="text-sm text-slate-600">Ảnh sản phẩm</label>
            <div class="flex items-center gap-3">
              <div class="w-24 h-24 bg-gray-100 rounded overflow-hidden border">
                <img *ngIf="model.imageUrl" [src]="model.imageUrl" class="w-full h-full object-cover" />
                <div *ngIf="!model.imageUrl" class="w-full h-full flex items-center justify-center text-xs text-slate-400">No image</div>
              </div>
              <div>
                <label class="inline-flex items-center gap-2 px-3 py-1 border rounded text-sm cursor-pointer">
                  Chọn ảnh
                  <input type="file" accept="image/*" (change)="onFile($any($event.target).files)" hidden />
                </label>
                <div class="text-xs text-slate-400 mt-1">Ảnh sẽ được lưu dưới dạng data URL trong localStorage (dev).</div>
              </div>
            </div>
          </div>

          <div class="flex gap-2">
            <button class="bg-indigo-600 text-white px-4 py-2 rounded" type="submit">Lưu</button>
            <button class="px-4 py-2 border rounded" type="button" (click)="cancel()">Hủy</button>
          </div>
        </form>
      </div>
    </div>
  `,
})
export class AdminProductsComponent {
  adding = signal(false);
  editing = signal(false);
  model: any = {};

  constructor(public storage: StorageService) {}

  startAdd() {
    this.model = { name: '', price: 0, imageUrl: '', categoryId: 1, description: '', stock: 0 };
    this.adding.set(true);
    this.editing.set(false);
  }

  edit(p: any) {
    this.model = { ...p };
    this.editing.set(true);
    this.adding.set(false);
    // scroll into view
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch {}
  }

  async remove(p: any) {
    if (!confirm('Xác nhận xóa sản phẩm này?')) return;
    await this.storage.delete('ts_products', p.id);
    await this.storage.logAdminAction('Delete product', `${p.name}`);
  }

  cancel() { this.adding.set(false); this.editing.set(false); this.model = {}; }

  async save(e: Event) {
    e.preventDefault();
    try {
      // coerce numeric fields
      this.model.price = Number(this.model.price) || 0;
      this.model.categoryId = Number(this.model.categoryId) || 1;
      this.model.stock = Number(this.model.stock) || 0;
      await this.storage.save('ts_products' as any, this.model);
      await this.storage.logAdminAction(this.model.id ? 'Update product' : 'Create product', `${this.model.name}`);
      this.cancel();
    } catch (err) { console.error(err); alert('Lưu thất bại'); }
  }

  onFile(files: FileList | null) {
    if (!files || files.length === 0) return;
    const f = files[0];
    if (f.size > 3_000_000) { alert('File quá lớn (max 3MB)'); return; }
    const r = new FileReader();
    r.onload = () => {
      this.model.imageUrl = String(r.result || '');
    };
    r.readAsDataURL(f);
  }
}
