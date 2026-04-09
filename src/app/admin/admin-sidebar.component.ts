import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-admin-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <aside class="w-64 h-screen p-4 bg-slate-800 text-slate-100 glass-effect">
      <div class="text-xl font-semibold mb-6">Admin</div>
      <nav class="flex flex-col gap-2 text-sm">
        <a routerLink="/admin" class="px-3 py-2 rounded hover:bg-slate-700">Dashboard</a>
        <a routerLink="/admin/products" class="px-3 py-2 rounded hover:bg-slate-700">Sản phẩm</a>
        <a routerLink="/admin/users" class="px-3 py-2 rounded hover:bg-slate-700">User</a>
        <a routerLink="/admin/notifications" class="px-3 py-2 rounded hover:bg-slate-700">Thông báo</a>
        <a routerLink="/admin/orders" class="px-3 py-2 rounded hover:bg-slate-700">Đơn hàng</a>
        <a routerLink="/admin/vouchers" class="px-3 py-2 rounded hover:bg-slate-700">Voucher</a>
        <a routerLink="/admin/invoices" class="px-3 py-2 rounded hover:bg-slate-700">Hóa đơn</a>
        <a routerLink="/admin/analytics" class="px-3 py-2 rounded hover:bg-slate-700">Thống kê</a>
      </nav>
    </aside>
  `,
})
export class AdminSidebarComponent {}
