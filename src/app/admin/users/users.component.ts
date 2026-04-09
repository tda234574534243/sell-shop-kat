import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StorageService } from '../../services/storage.service';
import { User } from '../../models/user';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div>
      <div class="mb-4 text-2xl font-semibold text-slate-100">Users Management</div>
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-semibold">Users</h3>
        <div class="text-sm text-slate-500">Yêu cầu xóa: <span class="font-medium text-indigo-600">{{ pendingCount }}</span></div>
      </div>

      <div class="grid grid-cols-1 gap-3 mb-4">
        <div *ngFor="let u of storage.users()" class="p-3 bg-white rounded shadow flex items-center justify-between">
          <div>
            <div class="font-medium text-slate-800">{{ u.name || u.email }}</div>
            <div class="text-xs text-slate-500">{{ u.email }} • Role: <span class="font-semibold">{{ u.role }}</span></div>
            <div *ngIf="u.deleteRequested" class="text-xs text-amber-600">Yêu cầu xóa tài khoản</div>
          </div>
          <div class="flex items-center gap-2">
            <select [(ngModel)]="u.role" (ngModelChange)="changeRole(u)" class="border px-2 py-1 rounded text-sm">
              <option value="USER">USER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
            <button class="px-3 py-1 border rounded text-sm" (click)="resetPassword(u)">Đặt lại mật khẩu</button>
            <button class="px-3 py-1 border rounded text-sm" (click)="toggleBlock(u)">{{ u.blocked ? 'Mở khóa' : 'Khóa' }}</button>
            <button class="px-3 py-1 bg-indigo-600 text-white rounded text-sm" (click)="edit(u)">Sửa</button>
            <button *ngIf="u.deleteRequested" class="px-3 py-1 bg-amber-500 text-white rounded text-sm" (click)="approveDelete(u)">Xác nhận xóa</button>
            <button class="px-3 py-1 bg-red-600 text-white rounded text-sm" (click)="remove(u)">Xóa</button>
          </div>
        </div>
      </div>

      <div *ngIf="editing()" class="bg-white p-4 rounded shadow">
        <h4 class="font-semibold mb-3">Chỉnh sửa người dùng</h4>
        <form (submit)="save($event)" class="grid grid-cols-1 gap-3">
          <input class="border px-3 py-2 rounded" [(ngModel)]="model.name" name="name" placeholder="Tên" />
          <input class="border px-3 py-2 rounded" [(ngModel)]="model.email" name="email" placeholder="Email" />
          <select class="border px-3 py-2 rounded" [(ngModel)]="model.role" name="role">
            <option value="CUSTOMER">CUSTOMER</option>
            <option value="USER">USER</option>
            <option value="ADMIN">ADMIN</option>
          </select>
          <div class="flex gap-2">
            <button class="bg-indigo-600 text-white px-4 py-2 rounded" type="submit">Lưu</button>
            <button class="px-4 py-2 border rounded" type="button" (click)="cancel()">Hủy</button>
          </div>
        </form>
      </div>
    </div>
  `,
})
export class AdminUsersComponent {
  editing = signal(false);
  model: any = {};

  constructor(public storage: StorageService) {}

  get pendingCount() {
    return (this.storage.users() || []).filter(u => u.deleteRequested).length;
  }

  async toggleBlock(u: User) {
    const updated = { ...u, blocked: !u.blocked } as any;
    await this.storage.save('ts_users' as any, updated as any);
    await this.storage.logAdminAction('Toggle user block', `${u.email} ${updated.blocked ? 'blocked' : 'unblocked'}`);
  }

  async changeRole(u: User) {
    await this.storage.save('ts_users' as any, { id: u.id, role: u.role } as any);
    await this.storage.logAdminAction('Change user role', `${u.email} -> ${u.role}`);
  }

  edit(u: User) {
    this.model = { ...u };
    this.editing.set(true);
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch {}
  }

  async remove(u: User) {
    if (!confirm('Xác nhận xóa tài khoản này?')) return;
    try {
      await this.storage.delete('ts_users', u.id);
      await this.storage.logAdminAction('Delete user', `${u.email}`);
    } catch (e) { console.error(e); alert('Xóa thất bại'); }
  }

  async approveDelete(u: User) {
    if (!confirm('Xác nhận xóa tài khoản theo yêu cầu?')) return;
    try {
      await this.storage.delete('ts_users', u.id);
      // optionally add admin note to contacts
      await this.storage.save('ts_contacts' as any, { name: 'System', email: 'system@admin', message: `User ${u.email} deleted by admin`, createdAt: new Date().toISOString() } as any);
      await this.storage.logAdminAction('Approve user deletion', `${u.email}`);
    } catch (e) { console.error(e); alert('Thao tác thất bại'); }
  }

  cancel() { this.editing.set(false); this.model = {}; }

  async save(e: Event) {
    e.preventDefault();
    try {
      await this.storage.save('ts_users' as any, this.model);
      await this.storage.logAdminAction('Update user', `${this.model.email}`);
      this.cancel();
    } catch (err) { console.error(err); alert('Lưu thất bại'); }
  }

  async resetPassword(u: User) {
    const pw = prompt(`Nhập mật khẩu mới cho ${u.email} (để trống để hủy)`);
    if (!pw) return;
    try {
      const hashed = btoa(pw);
      await this.storage.save('ts_users' as any, { id: u.id, passwordHash: hashed } as any);
      await this.storage.logAdminAction('Reset user password', `${u.email}`);
      alert('Mật khẩu đã được đặt lại.');
    } catch (e) { console.error(e); alert('Không thể đặt lại mật khẩu'); }
  }
}
