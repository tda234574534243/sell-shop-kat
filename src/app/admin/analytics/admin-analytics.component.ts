import { Component, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-analytics',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-4">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-semibold">Thống kê</h3>
        <div class="flex items-center gap-2">
          <input type="month" [(ngModel)]="month" class="border px-2 py-1 rounded" />
          <button class="px-3 py-1 border rounded" (click)="refresh()">Xem</button>
          <button class="px-3 py-1 border rounded" (click)="exportPdf()">Xuất PDF</button>
          <button class="px-3 py-1 border rounded" (click)="exportWord()">Xuất Word</button>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="bg-white p-4 rounded shadow">
          <h4 class="font-medium mb-2">Doanh thu theo ngày</h4>
          <div class="relative" style="height: 320px;">
            <canvas #barCanvas class="w-full h-full"></canvas>
          </div>
        </div>
        <div class="bg-white p-4 rounded shadow">
          <h4 class="font-medium mb-4">Thống kê số lượng</h4>
          <div class="space-y-4">
            <div class="flex justify-between items-center p-3 bg-slate-50 rounded">
              <span class="font-medium">Đơn hàng</span>
              <span class="text-lg font-bold text-indigo-600">{{ data.invoices }}</span>
            </div>
            <div class="flex justify-between items-center p-3 bg-slate-50 rounded">
              <span class="font-medium">Bình luận</span>
              <span class="text-lg font-bold text-green-600">{{ data.comments }}</span>
            </div>
            <div class="flex justify-between items-center p-3 bg-slate-50 rounded">
              <span class="font-medium">Đánh giá</span>
              <span class="text-lg font-bold text-yellow-600">{{ data.ratings }}</span>
            </div>
            <div class="flex justify-between items-center p-3 bg-slate-50 rounded">
              <span class="font-medium">Người dùng đã đăng ký</span>
              <span class="text-lg font-bold text-red-600">{{ data.registeredUsers }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class AdminAnalyticsComponent implements AfterViewInit {
  @ViewChild('barCanvas', { static: false }) barCanvas!: ElementRef<HTMLCanvasElement>;

  month = this.defaultMonth();
  data: any = { revenue: 0, invoices: 0, comments: 0, ratings: 0, registeredUsers: 0, dailyRevenue: [] };
  barChart: any = null;

  ngAfterViewInit(): void {
    this.refresh();
  }

  defaultMonth() {
    const d = new Date();
    const mm = (d.getMonth() + 1).toString().padStart(2, '0');
    return `${d.getFullYear()}-${mm}`;
  }

  refresh() {
    const [y, m] = (this.month || this.defaultMonth()).split('-').map(Number);
    // invoices
    let invoices: any[] = [];
    try { invoices = JSON.parse(localStorage.getItem('ts_invoices') || '[]') || []; } catch { invoices = []; }
    const invoicesThis = invoices.filter(i => {
      const d = new Date(i.createdAt);
      return d.getFullYear() === y && (d.getMonth() + 1) === m;
    });
    const revenue = invoicesThis.reduce((s, it) => s + Number(it.total || 0), 0);

    // Calculate daily revenue
    const daysInMonth = new Date(y, m, 0).getDate();
    const dailyRevenue = new Array(daysInMonth).fill(0);
    invoicesThis.forEach(i => {
      const d = new Date(i.createdAt);
      const day = d.getDate() - 1; // 0-based index
      dailyRevenue[day] += Number(i.total || 0);
    });

    // comments: scan localStorage keys comments:*
    let commentsCount = 0;
    let ratingsCount = 0;
    const usersSet = new Set<number>();
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i) || '';
        if (key.startsWith('comments:')) {
          const arr = JSON.parse(localStorage.getItem(key) || '[]') || [];
          for (const c of arr) {
            const d = new Date(c.createdAt);
            if (d.getFullYear() === y && (d.getMonth() + 1) === m) {
              commentsCount++;
              if (Number(c.rating) > 0) ratingsCount++;
              if (c.userId) usersSet.add(Number(c.userId));
            }
          }
        }
      }
    } catch (e) { console.error(e); }

    // registered users
    let registeredUsers = 0;
    try {
      const users = JSON.parse(localStorage.getItem('ts_users') || '[]') || [];
      registeredUsers = users.length;
    } catch (e) { console.error(e); }

    this.data = { revenue, invoices: invoicesThis.length, comments: commentsCount, ratings: ratingsCount, registeredUsers, dailyRevenue };
    this.drawCharts();
  }

  drawCharts() {
    try {
      // @ts-ignore
      const Chart = (window as any).Chart;
      if (!Chart) return;
      // bar chart: daily revenue
      const barEl = this.barCanvas.nativeElement;

      // canvas will inherit height from parent div
      barEl.style.width = '100%';
      barEl.style.height = '100%';

      const barCtx = barEl.getContext('2d');
      if (barCtx) {
        // destroy previous instance to avoid stacking
        try { if (this.barChart && this.barChart.destroy) this.barChart.destroy(); } catch (e) {}
        
        // Create labels for days 1 to end of month
        const daysInMonth = this.data.dailyRevenue.length;
        const labels = Array.from({length: daysInMonth}, (_, i) => (i + 1).toString());
        
        this.barChart = new Chart(barCtx, {
          type: 'bar',
          data: { 
            labels: labels, 
            datasets: [{ 
              label: 'Doanh thu (VND)', 
              data: this.data.dailyRevenue, 
              backgroundColor: '#4f46e5',
              borderColor: '#4f46e5',
              borderWidth: 1
            }] 
          },
          options: { 
            responsive: true, 
            maintainAspectRatio: false,
            plugins: {
              legend: { display: true }
            },
            scales: {
              y: {
                beginAtZero: true,
                ticks: {
                  callback: function(value: number | string) {
                    return value.toLocaleString() + ' VND';
                  }
                }
              }
            }
          }
        });
      }
    } catch (e) { console.error(e); }
  }

  exportPdf() {
    try {
      // @ts-ignore
      const { jsPDF } = (window as any).jspdf || {};
      if (!jsPDF) { 
        alert('PDF export unavailable - jsPDF not loaded'); 
        return; 
      }
      const doc = new jsPDF();
      doc.setFontSize(16);
      doc.text(`Thống kê ${this.month}`, 20, 20);
      doc.setFontSize(12);
      doc.text(`Doanh thu: ${this.data.revenue.toLocaleString()} VND`, 20, 35);
      doc.text(`Đơn hàng: ${this.data.invoices}`, 20, 45);
      doc.text(`Bình luận: ${this.data.comments}`, 20, 55);
      doc.text(`Đánh giá: ${this.data.ratings}`, 20, 65);
      doc.text(`Người dùng đã đăng ký: ${this.data.registeredUsers}`, 20, 75);
      doc.save(`analytics-${this.month}.pdf`);
    } catch (e) { 
      console.error('PDF export error:', e); 
      alert('Export failed: ' + (e as Error).message); 
    }
  }

  exportWord() {
    try {
      const html = `<h1>Thống kê ${this.month}</h1><p>Doanh thu: ${this.data.revenue}</p><p>Đơn hàng: ${this.data.invoices}</p><p>Bình luận: ${this.data.comments}</p><p>Đánh giá: ${this.data.ratings}</p>`;
      const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = `analytics-${this.month}.doc`; a.click();
      URL.revokeObjectURL(url);
    } catch (e) { console.error(e); alert('Export failed'); }
  }
}
