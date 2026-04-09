import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-50">
      <div class="w-full max-w-md bg-white p-6 rounded-xl shadow-lg">
        <h2 class="text-2xl font-semibold mb-4 text-slate-800">Đăng nhập</h2>
        <form (submit)="onSubmit($event)" class="space-y-3">
          <input [(ngModel)]="email" name="email" class="w-full px-3 py-2 border rounded-md" placeholder="Email" />
          <input [(ngModel)]="password" name="password" type="password" class="w-full px-3 py-2 border rounded-md" placeholder="Mật khẩu" />
          <div *ngIf="error" class="text-sm text-red-500">{{ error }}</div>
          <div class="flex gap-2">
            <button type="submit" class="bg-indigo-600 text-white w-full px-4 py-2 rounded-md">Đăng nhập</button>
          </div>
          <div class="text-sm text-slate-500 mt-2">Chưa có tài khoản? <a routerLink="/register" class="text-indigo-600">Đăng ký</a></div>
        </form>
      </div>
    </div>
  `,
})
export class LoginComponent {
  email = '';
  password = '';
  error = '';
  constructor(private auth: AuthService) {}

  async onSubmit(e: Event) {
    e.preventDefault();
    this.error = '';
    const ok = await this.auth.login(this.email, this.password);
    if (!ok) { this.error = 'Email hoặc mật khẩu không đúng.'; return; }
  }
}
