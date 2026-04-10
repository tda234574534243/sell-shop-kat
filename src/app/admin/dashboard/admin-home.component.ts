import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StorageService } from '../../services/storage.service';

@Component({
  selector: 'app-admin-home',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div>
      <div class="mb-4 text-2xl font-semibold text-black">Dashboard</div>
      <div class="grid grid-cols-1 xl:grid-cols-3 gap-4">
      <div class="xl:col-span-2 p-4 bg-white rounded text-black shadow-sm border border-slate-200">
        <h3 class="text-lg font-semibold mb-3">Quick stats</h3>
        <div class="grid grid-cols-2 gap-3">
          <div class="p-4 bg-slate-50 rounded">
            <div class="text-sm text-slate-600">Users</div>
            <div class="text-2xl font-bold mt-2 text-black">{{ storage.users().length }}</div>
          </div>
          <div class="p-4 bg-slate-50 rounded">
            <div class="text-sm text-slate-600">Products</div>
            <div class="text-2xl font-bold mt-2 text-black">{{ storage.products().length }}</div>
          </div>
          <div class="p-4 bg-slate-50 rounded">
            <div class="text-sm text-slate-600">Orders</div>
            <div class="text-2xl font-bold mt-2 text-black">{{ storage.orders().length }}</div>
          </div>
          <div class="p-4 bg-slate-50 rounded">
            <div class="text-sm text-slate-600">Activity logs</div>
            <div class="text-2xl font-bold mt-2 text-black">{{ storage.adminLogs().length }}</div>
          </div>
        </div>
      </div>

      <!-- Admin Activity Log -->
      <div class="xl:col-span-3 mt-4 rounded-xl bg-white shadow-sm border border-slate-200 overflow-hidden">
        <div class="flex items-center justify-between gap-4 p-4 bg-slate-50 border-b border-slate-200">
          <div>
            <div class="text-lg font-semibold text-slate-900">Admin activity log</div>
            <div class="text-sm text-slate-500">Mới nhất hiển thị trước</div>
          </div>
          <div class="rounded-full bg-indigo-600 px-3 py-1 text-sm font-semibold text-white">Total {{ storage.adminLogs().length }}</div>
        </div>
        <div *ngIf="storage.adminLogs().length === 0" class="p-4 text-sm text-slate-500">Chưa có hoạt động admin nào.</div>
        <div *ngFor="let log of storage.adminLogs().slice().reverse().slice(0, 5); let last = last" class="p-4" [class.border-b]="!last" [class.border-slate-200]="!last">
          <div class="flex items-center justify-between gap-3">
            <div class="text-sm font-semibold text-slate-900">{{ log.action }}</div>
            <div class="text-xs text-slate-400 whitespace-nowrap">{{ log.createdAt | date:'short' }}</div>
          </div>
          <div class="mt-1 text-sm text-slate-600">{{ log.details || 'Không có chi tiết' }}</div>
        </div>
      </div>
    </div>
  `,
})
export class AdminHomeComponent {
  constructor(public storage: StorageService) {}
}
