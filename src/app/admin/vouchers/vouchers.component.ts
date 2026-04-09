import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StorageService } from '../../services/storage.service';
import { Voucher } from '../../models/voucher';

@Component({
  selector: 'app-admin-vouchers',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-4">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h3 class="text-2xl font-semibold text-slate-900">Quản lý Voucher</h3>
          <p class="text-sm text-slate-500">Thêm, sửa, xóa voucher và tùy chỉnh giảm giá theo % hoặc giá trị cố định.</p>
        </div>
        <button class="bg-indigo-600 text-white px-4 py-2 rounded shadow" (click)="startAdd()">Tạo voucher mới</button>
      </div>

      <div *ngIf="editing()" class="mb-6 bg-white rounded-xl shadow p-4">
        <h4 class="text-lg font-semibold mb-4">{{ model.id ? 'Sửa voucher' : 'Tạo voucher mới' }}</h4>
        <form (submit)="save($event)" class="grid gap-4">
          <div class="grid md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Mã voucher</label>
              <input class="w-full border rounded px-3 py-2" [(ngModel)]="model.code" name="code" placeholder="NHANH10" required />
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Loại giảm giá</label>
              <select class="w-full border rounded px-3 py-2" [(ngModel)]="model.type" name="type">
                <option value="percent">Phần trăm</option>
                <option value="fixed">Tiền mặt</option>
              </select>
            </div>
          </div>

          <div class="grid md:grid-cols-3 gap-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Giá trị</label>
              <input type="number" class="w-full border rounded px-3 py-2" [(ngModel)]="model.amount" name="amount" min="0" />
              <div class="text-xs text-slate-500 mt-1">Phần trăm nếu chọn % hoặc số tiền VND nếu chọn cố định.</div>
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Số lượng</label>
              <input type="number" class="w-full border rounded px-3 py-2" [(ngModel)]="model.quantity" name="quantity" min="1" />
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Đã dùng</label>
              <input type="number" class="w-full border rounded px-3 py-2 bg-slate-50" [(ngModel)]="model.used" name="used" min="0" />
            </div>
          </div>

          <div class="grid md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Bắt đầu</label>
              <input type="date" class="w-full border rounded px-3 py-2" [(ngModel)]="model.validFrom" name="validFrom" required />
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Kết thúc</label>
              <input type="date" class="w-full border rounded px-3 py-2" [(ngModel)]="model.validTo" name="validTo" required />
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Mô tả (tùy chọn)</label>
            <textarea class="w-full border rounded px-3 py-2" [(ngModel)]="model.description" name="description" rows="3" placeholder="Ghi chú về voucher..."></textarea>
          </div>

          <div class="flex flex-wrap gap-3 mt-4">
            <button class="bg-indigo-600 text-white px-4 py-2 rounded" type="submit">Lưu voucher</button>
            <button class="px-4 py-2 border rounded" type="button" (click)="cancel()">Hủy</button>
          </div>
        </form>
      </div>

      <div class="overflow-x-auto bg-white rounded-xl shadow">
        <table class="min-w-full text-left">
          <thead class="bg-slate-100 text-sm text-slate-600 uppercase tracking-wide">
            <tr>
              <th class="px-4 py-3">Mã</th>
              <th class="px-4 py-3">Loại</th>
              <th class="px-4 py-3">Giá trị</th>
              <th class="px-4 py-3">Số lượng</th>
              <th class="px-4 py-3">Đã dùng</th>
              <th class="px-4 py-3">Còn lại</th>
              <th class="px-4 py-3">Thời hạn</th>
              <th class="px-4 py-3">Hành động</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let v of storage.vouchers()" class="border-t border-slate-200 hover:bg-slate-50">
              <td class="px-4 py-3 font-medium text-slate-900">{{ v.code }}</td>
              <td class="px-4 py-3 text-slate-600">{{ v.type === 'percent' ? 'Phần trăm' : 'Tiền mặt' }}</td>
              <td class="px-4 py-3 text-slate-600">{{ v.amount }}{{ v.type === 'percent' ? '%' : ' VND' }}</td>
              <td class="px-4 py-3 text-slate-600">{{ v.quantity }}</td>
              <td class="px-4 py-3 text-slate-600">{{ v.used || 0 }}</td>
              <td class="px-4 py-3 text-slate-600">{{ remaining(v) }}</td>
              <td class="px-4 py-3 text-slate-600">{{ v.validFrom | date:'dd/MM/yyyy' }} - {{ v.validTo | date:'dd/MM/yyyy' }}</td>
              <td class="px-4 py-3 text-slate-600">
                <div class="flex flex-wrap gap-2">
                  <button class="px-3 py-1 border rounded text-slate-700 hover:bg-slate-100" type="button" (click)="edit(v)">Sửa</button>
                  <button class="px-3 py-1 border rounded text-red-600 hover:bg-red-50" type="button" (click)="remove(v)">Xóa</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
        <div *ngIf="storage.vouchers().length === 0" class="p-4 text-sm text-slate-500">Chưa có voucher nào.</div>
      </div>
    </div>
  `,
})
export class AdminVouchersComponent {
  editing = signal(false);
  model: Voucher = this.defaultModel();

  constructor(public storage: StorageService) {}

  defaultModel(): Voucher {
    const today = new Date().toISOString().slice(0, 10);
    return {
      id: 0,
      code: '',
      type: 'percent',
      amount: 0,
      quantity: 1,
      used: 0,
      validFrom: today,
      validTo: today,
      description: '',
      createdAt: '',
    };
  }

  startAdd() {
    this.model = this.defaultModel();
    this.editing.set(true);
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch {}
  }

  edit(v: Voucher) {
    this.model = { ...v };
    this.editing.set(true);
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch {}
  }

  cancel() {
    this.editing.set(false);
    this.model = this.defaultModel();
  }

  remaining(v: Voucher) {
    return Math.max(0, v.quantity - (v.used || 0));
  }

  async save(e: Event) {
    e.preventDefault();
    if (!this.model.code.trim()) {
      alert('Vui lòng nhập mã voucher');
      return;
    }
    if (this.model.amount <= 0) {
      alert('Vui lòng nhập giá trị giảm giá');
      return;
    }
    if (this.model.quantity < 1) {
      alert('Số lượng phải lớn hơn 0');
      return;
    }
    if (new Date(this.model.validTo) < new Date(this.model.validFrom)) {
      alert('Ngày kết thúc phải sau ngày bắt đầu');
      return;
    }
    if (!this.model.createdAt) {
      this.model.createdAt = new Date().toISOString();
    }
    if (this.model.used == null) {
      this.model.used = 0;
    }

    await this.storage.save('ts_vouchers' as any, this.model as any);
    await this.storage.logAdminAction(this.model.id ? 'Update voucher' : 'Create voucher', this.model.code);
    this.cancel();
  }

  async remove(v: Voucher) {
    if (!confirm(`Xác nhận xóa voucher ${v.code}?`)) return;
    await this.storage.delete('ts_vouchers', v.id);
    await this.storage.logAdminAction('Delete voucher', v.code);
  }
}
