import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { StorageService } from '../../services/storage.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-6 max-w-3xl mx-auto">
      <h2 class="text-2xl font-semibold mb-4 text-slate-800">Hồ sơ cá nhân</h2>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="md:col-span-1">
          <div class="flex flex-col items-center">
            <div class="w-40 h-40 bg-gray-100 rounded-full overflow-hidden mb-3 border">
              <img *ngIf="avatarPreview()" [src]="avatarPreview()" class="w-full h-full object-cover" />
              <div *ngIf="!avatarPreview()" class="w-full h-full flex items-center justify-center text-3xl text-slate-700">{{ (userEmail() || '').charAt(0) | uppercase }}</div>
            </div>
            <label class="inline-flex items-center gap-2 px-3 py-1 border rounded text-sm cursor-pointer">
              Chọn ảnh
              <input type="file" accept="image/*" (change)="onFile($any($event.target).files)" hidden />
            </label>
            <div class="text-xs text-slate-400 mt-2">Kích thước tối đa 2MB. Ảnh được lưu trên localStorage (dev).</div>
          </div>
        </div>

        <div class="md:col-span-2">
          <form (submit)="save($event)" class="space-y-3 bg-white p-4 rounded shadow-sm">
            <div>
              <label class="block text-sm text-slate-600">Email</label>
              <div class="text-slate-800">{{ userEmail() }}</div>
            </div>

            <div>
              <label class="block text-sm text-slate-600">Họ và tên</label>
              <input class="w-full px-3 py-2 border rounded-md" [(ngModel)]="name" name="name" />
            </div>

            <div class="flex gap-2">
              <button class="bg-indigo-600 text-white px-4 py-2 rounded-md" type="submit">Lưu</button>
              <button class="px-4 py-2 border rounded-md" type="button" (click)="reset()">Hủy</button>
              <button class="px-4 py-2 border rounded-md text-red-600" type="button" (click)="requestDelete()">Yêu cầu xóa tài khoản</button>
            </div>
          </form>

            <div class="mt-6 bg-white p-4 rounded shadow-sm">
              <h3 class="font-semibold mb-3">Đổi mật khẩu</h3>
              <form (submit)="changePassword($event)" class="grid gap-3">
                <input class="border px-3 py-2 rounded" [(ngModel)]="currentPassword" name="currentPassword" type="password" placeholder="Mật khẩu hiện tại" />
                <input class="border px-3 py-2 rounded" [(ngModel)]="newPassword" name="newPassword" type="password" placeholder="Mật khẩu mới" />
                <input class="border px-3 py-2 rounded" [(ngModel)]="confirmPassword" name="confirmPassword" type="password" placeholder="Nhập lại mật khẩu mới" />
                <div class="flex gap-2">
                  <button class="bg-indigo-600 text-white px-3 py-1 rounded" type="submit">Đổi mật khẩu</button>
                  <button class="px-3 py-1 border rounded" type="button" (click)="clearPasswordFields()">Hủy</button>
                </div>
              </form>
            </div>
        </div>
      </div>
      
      <div class="mt-6 bg-white p-4 rounded shadow-sm">
        <h3 class="font-semibold mb-3">Lịch sử giao dịch</h3>
        <div *ngIf="invoices.length === 0" class="text-sm text-slate-500">Chưa có giao dịch.</div>
        <ul *ngIf="invoices.length" class="space-y-2">
          <li *ngFor="let inv of invoices" class="p-3 border rounded flex justify-between items-center">
            <div>
              <div class="font-medium">Hóa đơn #{{ inv.id }} • {{ inv.createdAt | date:'short' }}</div>
              <div class="text-sm text-slate-500">Tổng: {{ inv.total | number }}</div>
            </div>
            <div class="flex gap-2">
              <button class="px-3 py-1 border rounded" (click)="viewInvoice(inv)">Xem</button>
            </div>
          </li>
        </ul>
      </div>
    </div>
  `,
})
export class ProfileComponent {
  name = '';
  private _avatar = signal<string | null>(null);
    currentPassword = '';
    newPassword = '';
    confirmPassword = '';

  constructor(public auth: AuthService, private storage: StorageService, private router: Router) {
    const s = this.auth.currentUser();
    if (s) this.loadUser(s.id);
    this.loadInvoices();
  }

  userEmail() { return this.auth.currentUser()?.email || ''; }
  avatarPreview() { return this._avatar(); }

  async loadUser(id: number) {
    const u = await this.storage.getById<any>('ts_users', id);
    if (u) {
      this.name = u.name || '';
      this._avatar.set(u.avatar || null);
    }
  }

  onFile(files: FileList | null) {
    if (!files || files.length === 0) return;
    const f = files[0];
    if (f.size > 2_000_000) { alert('File quá lớn (max 2MB)'); return; }
    const r = new FileReader();
    r.onload = () => {
      this._avatar.set(String(r.result || ''));
    };
    r.readAsDataURL(f);
  }

  async save(e: Event) {
    e.preventDefault();
    const s = this.auth.currentUser();
    if (!s) { alert('Không có user'); return; }
    const payload: any = { id: s.id, name: this.name };
    if (this._avatar()) payload.avatar = this._avatar();
    try {
      await this.storage.save('ts_users' as any, payload);
      alert('Lưu hồ sơ thành công');
    } catch (err) { console.error(err); alert('Lưu thất bại'); }
  }

  reset() { const s = this.auth.currentUser(); if (s) this.loadUser(s.id); }

  async requestDelete() {
    const s = this.auth.currentUser();
    if (!s) { alert('Không có user'); return; }
    if (!confirm('Bạn có chắc muốn gửi yêu cầu xóa tài khoản?')) return;
    try {
      // mark user's deleteRequested flag
      await this.storage.save('ts_users' as any, { id: s.id, deleteRequested: true } as any);
      // create a notification/contact record for admin
      await this.storage.save('ts_contacts' as any, { name: this.name || s.email, email: s.email, message: `REQUEST_DELETE:${s.id}`, createdAt: new Date().toISOString() } as any);
      alert('Yêu cầu đã được gửi tới quản trị viên.');
    } catch (e) { console.error(e); alert('Gửi yêu cầu thất bại'); }
  }

  clearPasswordFields() { this.currentPassword = ''; this.newPassword = ''; this.confirmPassword = ''; }

  async changePassword(e: Event) {
    e.preventDefault();
    const s = this.auth.currentUser();
    if (!s) { alert('Không có user'); return; }
    if (!this.currentPassword || !this.newPassword || !this.confirmPassword) { alert('Vui lòng nhập đầy đủ'); return; }
    if (this.newPassword !== this.confirmPassword) { alert('Mật khẩu mới không khớp'); return; }
    // verify current password
    try {
      const u = await this.storage.getById<any>('ts_users', s.id);
      if (!u) { alert('Người dùng không tồn tại'); return; }
      const curHash = btoa(this.currentPassword);
      if (curHash !== u.passwordHash) { alert('Mật khẩu hiện tại không đúng'); return; }
      // update password
      const newHash = btoa(this.newPassword);
      await this.storage.save('ts_users' as any, { id: s.id, passwordHash: newHash } as any);
      alert('Đổi mật khẩu thành công');
      this.clearPasswordFields();
    } catch (err) { console.error(err); alert('Không thể đổi mật khẩu'); }
  }

  invoices: any[] = [];

  async loadInvoices() {
    try { this.invoices = JSON.parse(localStorage.getItem('ts_invoices') || '[]') || []; } catch { this.invoices = []; }
    const s = this.auth.currentUser();
    if (s) this.invoices = this.invoices.filter(i => i.userId === s.id).reverse();
  }

  viewInvoice(inv: any) {
    this.router.navigate(['/invoice', inv.id]);
  }
}
