import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-50">
      <div class="w-full max-w-md bg-white p-6 rounded-xl shadow-lg">
        <h2 class="text-2xl font-semibold mb-4 text-slate-800">Đăng ký</h2>
        <form (submit)="onSubmit($event)" class="space-y-3">
          <input [(ngModel)]="name" name="name" class="w-full px-3 py-2 border rounded-md" placeholder="Họ và tên" />
          <input [(ngModel)]="email" name="email" class="w-full px-3 py-2 border rounded-md" placeholder="Email" />
          <input [(ngModel)]="password" name="password" type="password" class="w-full px-3 py-2 border rounded-md" placeholder="Mật khẩu" />
          <div *ngIf="error" class="text-sm text-red-500">{{ error }}</div>
          <div class="flex gap-2">
            <button type="submit" class="bg-indigo-600 text-white w-full px-4 py-2 rounded-md">Đăng ký</button>
          </div>
          <div class="text-sm text-slate-500 mt-2">Đã có tài khoản? <a routerLink="/login" class="text-indigo-600">Đăng nhập</a></div>
        </form>
      </div>
    </div>
  `,
})
export class RegisterComponent {
  name = '';
  email = '';
  password = '';
  error = '';
  constructor(private auth: AuthService) {}

  async onSubmit(e: Event) {
    e.preventDefault();
    this.error = '';
    const ok = await this.auth.register({ name: this.name, email: this.email, password: this.password });
    if (!ok) { this.error = 'Đăng ký thất bại, email có thể đã được sử dụng.'; return; }
  }
}
