import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StorageService } from '../../services/storage.service';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-4">
      <div class="mb-4 text-2xl font-semibold text-slate-100">Orders Management</div>
      <div *ngIf="(storage.orders() || []).length === 0" class="text-sm text-slate-400">No orders yet.</div>
      <div class="space-y-3">
        <div *ngFor="let o of storage.orders()" class="p-3 bg-slate-800 rounded-lg">
          <div class="flex justify-between items-center">
            <div>
              <div class="font-medium">Order #{{ o.id }} — {{ o.status }}</div>
              <div class="text-sm text-slate-400">User: {{ o.userId }} • {{ o.createdAt | date:'short' }}</div>
            </div>
            <div class="flex gap-2">
              <button class="btn btn-sm" (click)="viewDetails(o)">View</button>
              <button class="btn btn-sm btn-ghost" (click)="approve(o)">Approve</button>
              <button class="btn btn-sm btn-outline" (click)="printInvoice(o)">Print</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class AdminOrdersComponent {
  constructor(public storage: StorageService) {}

  viewDetails(o: any) {
    alert('Order details:\n' + JSON.stringify(o, null, 2));
  }

  async approve(o: any) {
    try {
      await this.storage.save('ts_orders' as any, { ...o, status: 'approved' });
      await this.storage.logAdminAction('Approve order', `Order #${o.id}`);
      alert('Order approved');
    } catch (e) { alert('Failed to update order'); }
  }

  printInvoice(o: any) {
    const html = `
      <html>
      <head>
        <title>Invoice #${o.id}</title>
        <style>body{font-family: Arial, Helvetica, sans-serif; padding:20px;} .h{font-weight:700}</style>
      </head>
      <body>
        <h1>Invoice #${o.id}</h1>
        <div>Date: ${o.createdAt}</div>
        <div>User ID: ${o.userId}</div>
        <div>Status: ${o.status}</div>
        <div>Total: ${o.total}</div>
        <hr />
        <div>Thank you for your purchase.</div>
      </body>
      </html>
    `;
    const w = window.open('', '_blank');
    if (!w) { alert('Unable to open print window'); return; }
    w.document.open();
    w.document.write(html);
    w.document.close();
    w.focus();
    setTimeout(() => { w.print(); }, 300);
    this.storage.logAdminAction('Print order invoice', `Order #${o.id}`);
  }
}
