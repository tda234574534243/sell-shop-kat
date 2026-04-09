import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { StorageService } from '../../services/storage.service';

@Component({
  selector: 'app-admin-invoices',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-4">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-semibold">Quản lý hóa đơn</h3>
        <input [(ngModel)]="q" placeholder="Tìm theo ID hoặc email" class="border px-3 py-2 rounded" />
      </div>

      <div *ngFor="let inv of filtered" class="p-3 bg-white rounded shadow mb-2 flex justify-between items-center">
        <div>
          <div class="font-medium">#{{ inv.id }} • {{ inv.userEmail || 'Khách' }}</div>
          <div class="text-sm text-slate-500">Ngày: {{ inv.createdAt }}</div>
          <div class="text-sm">Tổng: {{ inv.total | number }}</div>
        </div>
        <div class="flex gap-2">
          <button class="px-3 py-1 border rounded" (click)="view(inv)">Xem</button>
          <button class="px-3 py-1 border rounded text-red-600" (click)="remove(inv)">Xóa</button>
        </div>
      </div>
    </div>
  `,
})
export class AdminInvoicesComponent {
  invoices: any[] = [];
  q = '';

  constructor(private router: Router, private storage: StorageService) {
    this.load();
  }

  load() {
    try { this.invoices = JSON.parse(localStorage.getItem('ts_invoices') || '[]') || []; } catch { this.invoices = []; }
  }

  get filtered() {
    if (!this.q) return this.invoices.slice().reverse();
    const q = this.q.toLowerCase();
    return this.invoices.filter(i => String(i.id).includes(q) || (i.userEmail || '').toLowerCase().includes(q)).reverse();
  }

  view(inv: any) {
    this.router.navigate(['/invoice', inv.id]);
  }

  async remove(inv: any) {
    if (!confirm('Xác nhận xóa hóa đơn #' + inv.id + '?')) return;
    try {
      const arr = JSON.parse(localStorage.getItem('ts_invoices') || '[]') || [];
      const filtered = arr.filter((x: any) => x.id !== inv.id);
      localStorage.setItem('ts_invoices', JSON.stringify(filtered));
      await this.storage.logAdminAction('Delete invoice', `Invoice #${inv.id}`);
      this.load();
    } catch (e) { console.error(e); }
  }
}
