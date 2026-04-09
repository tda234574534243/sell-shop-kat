import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-invoice-print',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-6 max-w-4xl mx-auto bg-white mt-6 rounded shadow" *ngIf="invoice">
      <div class="flex justify-between items-center mb-6">
        <div>
          <h2 class="text-2xl font-bold">Hóa đơn #{{ invoice.id }}</h2>
          <div class="text-sm text-slate-600">Ngày: {{ invoice.createdAt | date:'short' }}</div>
          <div class="text-sm text-slate-600">Khách: {{ invoice.firstName }} ({{ invoice.email }})</div>
        </div>
        <div class="text-right">
          <button class="px-3 py-2 border rounded mr-2" (click)="print()">In</button>
          <button class="px-3 py-2 bg-indigo-600 text-white rounded" (click)="downloadPdf()">Tải PDF</button>
        </div>
      </div>

      <!-- Shipping Information -->
      <div class="mb-6 p-4 bg-slate-50 rounded">
        <h3 class="text-lg font-semibold mb-3">Thông tin giao hàng</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div><strong>Họ tên:</strong> {{ invoice.firstName }}</div>
          <div *ngIf="invoice.companyName"><strong>Công ty:</strong> {{ invoice.companyName }}</div>
          <div><strong>Địa chỉ:</strong> {{ invoice.streetAddress }}</div>
          <div *ngIf="invoice.apartment"><strong>Phòng/tầng:</strong> {{ invoice.apartment }}</div>
          <div><strong>Thành phố:</strong> {{ invoice.city }}</div>
          <div><strong>Số điện thoại:</strong> {{ invoice.phone }}</div>
          <div class="md:col-span-2"><strong>Email:</strong> {{ invoice.email }}</div>
        </div>
      </div>

      <table class="w-full border-collapse mb-4">
        <thead>
          <tr class="text-left text-sm text-slate-600"><th>Sản phẩm</th><th>Giá</th><th>Số lượng</th><th>Tổng</th></tr>
        </thead>
        <tbody>
          <tr *ngFor="let it of invoice.items" class="text-sm border-t"><td>{{ it.name }}</td><td>{{ it.price | number }}</td><td>{{ it.quantity }}</td><td>{{ (it.price * it.quantity) | number }}</td></tr>
        </tbody>
      </table>

      <div class="text-right space-y-1">
        <div class="text-sm">Subtotal: {{ invoice.subtotal | number }}</div>
        <div class="text-sm">VAT: {{ invoice.vat | number }}</div>
        <div class="text-sm">Ship: {{ invoice.shipping | number }}</div>
        <div class="text-sm" *ngIf="invoice.discount && invoice.discount > 0">Giảm giá: -{{ invoice.discount | number }}</div>
        <div class="text-sm" *ngIf="invoice.voucherCode">Mã voucher: {{ invoice.voucherCode }}</div>
        <div class="text-lg font-bold">Total: {{ invoice.total | number }}</div>
      </div>
    </div>

    <div class="p-6 max-w-4xl mx-auto bg-white mt-6 rounded shadow" *ngIf="!invoice">
      <div class="text-center text-slate-600">
        <h2 class="text-xl font-bold mb-2">Không tìm thấy hóa đơn</h2>
        <p>Hóa đơn có thể đã bị xóa hoặc không tồn tại.</p>
        <button class="mt-4 px-4 py-2 bg-indigo-600 text-white rounded" onclick="window.close()">Đóng</button>
      </div>
    </div>
  `,
})
export class InvoicePrintComponent {
  invoice: any = null;
  constructor(private route: ActivatedRoute) {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      try {
        const raw = localStorage.getItem('ts_invoices');
        const arr = raw ? JSON.parse(raw) : [];
        const found = arr.find((x: any) => String(x.id) === String(id));
        if (found) this.invoice = found;
      } catch (e) { console.error(e); }
    }
  }

  print() {
    try { window.print(); } catch (e) { console.error(e); }
  }

  downloadPdf() {
    try {
      // use jsPDF if available
      // @ts-ignore
      const { jsPDF } = window.jspdf || (window as any).jspdf || {};
      if (jsPDF) {
        const doc = new jsPDF();
        doc.text(`Hóa đơn #${this.invoice.id}`, 10, 10);
        doc.text(`Khách: ${this.invoice.userEmail || 'Khách'}`, 10, 20);
        let y = 30;
        this.invoice.items.forEach((it: any) => {
          doc.text(`${it.name} x${it.quantity} - ${it.price}`, 10, y); y += 8;
        });
        doc.text(`Total: ${this.invoice.total}`, 10, y + 8);
        doc.save(`invoice-${this.invoice.id}.pdf`);
        return;
      }
      alert('PDF export not available');
    } catch (e) { console.error(e); alert('Export failed'); }
  }
}
