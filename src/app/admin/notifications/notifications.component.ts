import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StorageService } from '../../services/storage.service';

@Component({
  selector: 'app-admin-notifications',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-4">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-semibold">Quản lý Thông báo</h3>
        <button class="bg-indigo-600 text-white px-3 py-1 rounded" (click)="startAdd()">Tạo thông báo</button>
      </div>

      <div *ngIf="(storage.notifications() || []).length === 0" class="text-sm text-slate-500 mb-3">Chưa có thông báo.</div>

      <div class="grid grid-cols-1 gap-3 mb-6">
        <div *ngFor="let n of storage.notifications()" class="p-3 bg-white rounded shadow flex justify-between items-start">
          <div class="flex gap-3">
            <div *ngIf="n.imageUrl" class="w-20 h-16 overflow-hidden rounded border"><img [src]="n.imageUrl" class="w-full h-full object-cover" /></div>
            <div>
              <div class="font-medium text-slate-800">{{ n.title }}</div>
              <div class="text-sm text-slate-600">{{ n.body }}</div>
              <div class="text-xs text-slate-400">Hết hạn: {{ n.expiresAt || 'Không' }}</div>
            </div>
          </div>
          <div class="flex flex-col gap-2">
            <button class="px-3 py-1 border rounded" (click)="edit(n)">Sửa</button>
            <button class="px-3 py-1 bg-red-600 text-white rounded" (click)="remove(n)">Xóa</button>
          </div>
        </div>
      </div>

      <div *ngIf="editing() || adding()" class="bg-white p-4 rounded shadow">
        <h4 class="font-semibold mb-3">{{ adding() ? 'Tạo Thông báo' : 'Chỉnh sửa Thông báo' }}</h4>
        <form (submit)="save($event)" class="grid grid-cols-1 gap-3">
          <label class="text-sm text-slate-600">Tiêu đề</label>
          <input class="border px-3 py-2 rounded" [(ngModel)]="model.title" name="title" required />

          <label class="text-sm text-slate-600">Nội dung</label>
          <textarea class="border px-3 py-2 rounded" [(ngModel)]="model.body" name="body"></textarea>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="text-sm text-slate-600">Màu nền (CSS)</label>
              <input class="border px-3 py-2 rounded" [(ngModel)]="model.color" name="color" placeholder="#f59e0b or rgba(.. )" />
            </div>
            <div>
              <label class="text-sm text-slate-600">Hết hạn</label>
              <input type="date" class="border px-3 py-2 rounded" [(ngModel)]="model.expiresAt" name="expiresAt" />
            </div>
          </div>

          <div>
            <label class="text-sm text-slate-600">Ảnh (tùy chọn)</label>
            <div class="flex items-center gap-3">
              <div class="w-24 h-24 bg-gray-100 rounded overflow-hidden border">
                <img *ngIf="model.imageUrl" [src]="model.imageUrl" class="w-full h-full object-cover" />
                <div *ngIf="!model.imageUrl" class="w-full h-full flex items-center justify-center text-xs text-slate-400">No image</div>
              </div>
              <label class="inline-flex items-center gap-2 px-3 py-1 border rounded text-sm cursor-pointer">
                Chọn ảnh
                <input type="file" accept="image/*" (change)="onFile($any($event.target).files)" hidden />
              </label>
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
export class AdminNotificationsComponent {
  adding = signal(false);
  editing = signal(false);
  model: any = {};

  constructor(public storage: StorageService) {}

  startAdd() {
    this.model = { title: '', body: '', color: '#f59e0b', imageUrl: '', expiresAt: '' };
    this.adding.set(true); this.editing.set(false);
  }

  edit(n: any) { this.model = { ...n }; this.editing.set(true); this.adding.set(false); try{ window.scrollTo({ top: 0, behavior: 'smooth' }) }catch{} }

  async remove(n: any) {
    if (!confirm('Xóa thông báo này?')) return;
    await this.storage.delete('ts_notifications', n.id);
    await this.storage.logAdminAction('Delete notification', `${n.title}`);
  }

  cancel() { this.adding.set(false); this.editing.set(false); this.model = {}; }

  async save(e: Event) {
    e.preventDefault();
    try {
      if (this.model.expiresAt === '') delete this.model.expiresAt;
      this.model.createdAt = this.model.createdAt || new Date().toISOString();
      await this.storage.save('ts_notifications' as any, this.model);
      await this.storage.logAdminAction(this.model.id ? 'Update notification' : 'Create notification', `${this.model.title}`);
      this.cancel();
    } catch (err) { console.error(err); alert('Lưu thất bại'); }
  }

  onFile(files: FileList | null) {
    if (!files || files.length === 0) return; const f = files[0]; if (f.size > 3_000_000) { alert('File quá lớn (max 3MB)'); return; }
    const r = new FileReader(); r.onload = () => { this.model.imageUrl = String(r.result || ''); }; r.readAsDataURL(f);
  }
}
