import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { StorageService } from '../../services/storage.service';

@Component({
  selector: 'app-notification-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="max-w-3xl mx-auto bg-white rounded shadow p-6">
      <div *ngIf="item; else missing">
        <div class="flex items-start gap-4">
          <div *ngIf="item.imageUrl" class="w-28 h-20 overflow-hidden rounded">
            <img [src]="item.imageUrl" class="w-full h-full object-cover" />
          </div>
          <div>
            <h1 class="text-xl font-semibold">{{ item.title }}</h1>
            <div class="text-sm text-slate-500">{{ item.createdAt | date:'medium' }}</div>
          </div>
        </div>
        <div class="mt-4 text-slate-800" [innerHTML]="item.body"></div>
        <div *ngIf="item.expiresAt" class="mt-4 text-sm text-slate-500">Hết hạn: {{ item.expiresAt | date:'medium' }}</div>
        <div class="mt-6">
          <a routerLink="/" class="text-indigo-600 hover:underline">Quay về trang chủ</a>
        </div>
      </div>
      <ng-template #missing>
        <div class="text-center py-12 text-slate-500">Thông báo không tìm thấy hoặc đã hết hạn.</div>
      </ng-template>
    </div>
  `,
})
export class NotificationDetailComponent {
  item: any = null;

  constructor(private route: ActivatedRoute, private storage: StorageService) {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!isNaN(id)) {
      const n = this.storage.notifications().find((x: any) => x.id === id);
      if (n) {
        // ensure not expired
        if (n.expiresAt) {
          const t = new Date(n.expiresAt).getTime();
          if (!isNaN(t) && t > Date.now()) this.item = n;
        } else this.item = n;
      }
    }
  }
}
