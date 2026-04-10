import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StorageService } from '../../services/storage.service';
import { ImageStorageService } from '../../services/image-storage.service';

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
              <label class="text-sm text-slate-600">Ảnh sản phẩm (nhiều)</label>
              <div class="flex flex-col gap-2">
                <div class="flex items-center gap-3 flex-wrap">
                  <div *ngFor="let img of (model.images || []); let i = index" class="w-24 h-24 bg-gray-100 rounded overflow-hidden border relative">
                    <img [src]="resolvedAdminImages[img] || img" class="w-full h-full object-cover" />
                    <button class="absolute top-1 right-1 bg-white rounded-full p-1 text-xs" (click)="removeImage(i)" title="Remove">✕</button>
                  </div>
                  <div *ngIf="!(model.images && model.images.length)" class="w-24 h-24 bg-gray-100 rounded overflow-hidden border flex items-center justify-center text-xs text-slate-400">No image</div>
                </div>

                <div class="flex items-center gap-3">
                  <label class="inline-flex items-center gap-2 px-3 py-1 border rounded text-sm cursor-pointer">
                    Upload ảnh
                    <input type="file" accept="image/*" (change)="onFiles($any($event.target).files)" multiple hidden />
                  </label>

                    <input [(ngModel)]="newImageUrl" name="newImageUrl" placeholder="Paste image URL and press Add" class="border px-3 py-2 rounded flex-1" />
                  <button type="button" class="px-3 py-1 border rounded" (click)="addImageUrl()">Add</button>
                </div>
                <div class="text-xs text-slate-400">Uploaded images are saved as data URLs in localStorage (dev).</div>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="text-sm text-slate-600">On Sale</label>
                <div class="mt-1">
                  <label class="inline-flex items-center gap-2">
                    <input type="checkbox" [(ngModel)]="model.onSale" name="onSale" />
                    <span class="text-sm">Kích hoạt giảm giá</span>
                  </label>
                </div>
              </div>

              <div>
                <label class="text-sm text-slate-600">Discount Type</label>
                <select class="border px-3 py-2 rounded w-full" [(ngModel)]="model.discountType" name="discountType">
                  <option value="percent">Percent (%)</option>
                  <option value="fixed">Fixed (VND)</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="text-sm text-slate-600">Discount Value</label>
                <input class="border px-3 py-2 rounded w-full" [(ngModel)]="model.discountValue" name="discountValue" type="number" />
              </div>

              <div>
                <label class="text-sm text-slate-600">Sale Price (optional, VND)</label>
                <input class="border px-3 py-2 rounded w-full" [(ngModel)]="model.salePrice" name="salePrice" type="number" />
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="text-sm text-slate-600">Sale Starts At</label>
                <input class="border px-3 py-2 rounded w-full" [(ngModel)]="model.saleStartsAt" name="saleStartsAt" type="datetime-local" />
              </div>
              <div>
                <label class="text-sm text-slate-600">Sale Ends At</label>
                <input class="border px-3 py-2 rounded w-full" [(ngModel)]="model.saleEndsAt" name="saleEndsAt" type="datetime-local" />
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
  newImageUrl = '';
  uploadingCount = 0;
  // cache resolved data URLs for preview (keyed by original token or URL)
  resolvedAdminImages: Record<string, string> = {};

  constructor(public storage: StorageService, private imageStore: ImageStorageService) {}

  startAdd() {
    this.model = { name: '', price: 0, images: [], imageUrl: '', categoryId: 1, description: '', stock: 0 };
    this.adding.set(true);
    this.editing.set(false);
  }

  edit(p: any) {
    // ensure images array exists for editing
    this.model = { ...p, images: Array.isArray(p.images) ? [...p.images] : (p.imageUrl ? [p.imageUrl] : []) };
    this.editing.set(true);
    this.adding.set(false);
    // scroll into view
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch {}
    // resolve any idb:// tokens for preview
    (this.model.images || []).forEach((img: string) => {
      if (typeof img === 'string' && img.startsWith('idb://')) {
        const id = Number(img.replace('idb://', ''));
        this.imageStore.get(id).then(data => { if (data) this.resolvedAdminImages[img] = data; }).catch(() => {});
      }
    });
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
      // wait for FileReader uploads to finish (max 10s)
      const start = Date.now();
      while (this.uploadingCount > 0 && Date.now() - start < 10000) {
        // small delay
        // eslint-disable-next-line no-await-in-loop
        await new Promise(r => setTimeout(r, 150));
      }

      if (this.uploadingCount > 0) {
        alert('Vẫn đang upload ảnh — vui lòng chờ một chút rồi thử lại.');
        return;
      }
      // coerce numeric fields
      this.model.price = Number(this.model.price) || 0;
      this.model.categoryId = Number(this.model.categoryId) || 1;
      this.model.stock = Number(this.model.stock) || 0;
      // discount fields
      this.model.discountValue = Number(this.model.discountValue) || 0;
      if (!this.model.discountType) this.model.discountType = undefined;
      // normalize datetime-local to ISO if provided
      if (this.model.saleStartsAt) {
        const s = new Date(this.model.saleStartsAt);
        if (!isNaN(s.getTime())) this.model.saleStartsAt = s.toISOString();
      }
      if (this.model.saleEndsAt) {
        const s = new Date(this.model.saleEndsAt);
        if (!isNaN(s.getTime())) this.model.saleEndsAt = s.toISOString();
      }
      // onSale flag: set true if saleEndsAt in future or salePrice/discount present
      try {
        const now = Date.now();
        this.model.onSale = !!(
          (this.model.saleEndsAt && new Date(this.model.saleEndsAt).getTime() > now) ||
          (this.model.salePrice && this.model.salePrice > 0) ||
          (this.model.discountValue && this.model.discountValue > 0)
        );
      } catch {}
      // normalize images: ensure array of strings and set primary imageUrl
      if (!Array.isArray(this.model.images)) this.model.images = this.model.images ? [this.model.images] : [];
      this.model.images = (this.model.images || []).map((x: any) => String(x || '').trim()).filter((x: string) => x.length > 0);
      if ((!this.model.imageUrl || this.model.imageUrl === '') && this.model.images && this.model.images.length) this.model.imageUrl = this.model.images[0];

      // ensure id is numeric when present
      if (this.model.id) this.model.id = Number(this.model.id);

      const saved = await this.storage.save('ts_products' as any, this.model);
      // force reload to ensure signals updated for consumers
      try { this.storage.reloadAllSignals(); } catch {}
      await this.storage.logAdminAction(this.model.id ? 'Update product' : 'Create product', `${this.model.name}`);
      this.cancel();
    } catch (err) { console.error(err); alert('Lưu thất bại'); }
  }

  onFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      if (f.size > 10_000_000) { alert('File quá lớn (max 10MB)'); continue; }
      this.uploadingCount++;
      // compress and convert to data URL before storing
      this.compressImageFile(f, 1200, 0.8).then(async (dataUrl) => {
        try {
          // save binary/text data to IndexedDB and keep a small reference in product
          const id = await this.imageStore.save(dataUrl);
          const token = `idb://${id}`;
          if (!this.model.images) this.model.images = [];
          this.model.images.push(token);
          // resolve immediately for preview
          this.resolvedAdminImages[token] = dataUrl;
          if (!this.model.imageUrl) this.model.imageUrl = token;
        } catch (err) {
          console.error('Image store failed', err);
          // fallback: keep dataUrl in memory but avoid persisting huge blobs
          if (!this.model.images) this.model.images = [];
          this.model.images.push(dataUrl);
          if (!this.model.imageUrl) this.model.imageUrl = dataUrl;
        } finally {
          this.uploadingCount = Math.max(0, this.uploadingCount - 1);
        }
      }).catch((err) => {
        console.error('Image compress failed', err);
        this.uploadingCount = Math.max(0, this.uploadingCount - 1);
      });
    }
  }

  // compress image file to a JPEG data URL at maxDimension and quality
  compressImageFile(file: File, maxDimension = 1200, quality = 0.8): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = (e) => reject(e);
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          try {
            const canvas = document.createElement('canvas');
            let { width, height } = img;
            if (width > maxDimension || height > maxDimension) {
              const ratio = width / height;
              if (ratio > 1) {
                width = maxDimension;
                height = Math.round(maxDimension / ratio);
              } else {
                height = maxDimension;
                width = Math.round(maxDimension * ratio);
              }
            }
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            if (!ctx) return reject(new Error('Canvas not supported'));
            ctx.drawImage(img, 0, 0, width, height);
            const dataUrl = canvas.toDataURL('image/jpeg', quality);
            resolve(dataUrl);
          } catch (err) { reject(err); }
        };
        img.onerror = (e) => reject(e);
        img.src = String(reader.result || '');
      };
      reader.readAsDataURL(file);
    });
  }

  addImageUrl() {
    if (!this.newImageUrl) return;
    if (!this.model.images) this.model.images = [];
    const url = this.newImageUrl.trim();
    this.model.images.push(url);
    // cache direct URLs for preview
    this.resolvedAdminImages[url] = url;
    if (!this.model.imageUrl) this.model.imageUrl = this.newImageUrl.trim();
    this.newImageUrl = '';
  }

  removeImage(index: number) {
    if (!this.model.images) return;
    const removed = this.model.images.splice(index, 1);
    // remove cached preview
    if (removed && removed.length) {
      const key = String(removed[0]);
      if (this.resolvedAdminImages[key]) delete this.resolvedAdminImages[key];
    }
    if (this.model.images.length === 0) this.model.imageUrl = '';
    else this.model.imageUrl = this.model.images[0];
  }
}
