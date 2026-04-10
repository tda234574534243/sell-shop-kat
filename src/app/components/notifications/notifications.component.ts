import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { StorageService } from '../../services/storage.service';
import { UiService } from '../../services/ui.service';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div *ngIf="ui.notificationsOpen()" id="notifications-panel" class="max-w-7xl mx-auto px-4 mb-4">
      <div *ngIf="list.length > 0; else emptyState" class="space-y-3">
        <div *ngFor="let n of list" class="p-3 rounded-lg flex items-start gap-3" [ngStyle]="{'background': n.color || '#f8fafc', 'color': textColor(n.color)}">
          <div *ngIf="n.imageUrl" class="w-20 h-16 overflow-hidden rounded">
            <img [src]="n.imageUrl" class="w-full h-full object-cover" />
          </div>
          <div>
            <a [routerLink]="['/notification', n.id]" class="font-semibold hover:underline block">{{ n.title }}</a>
            <div class="text-sm">{{ n.body }}</div>
            <div *ngIf="n.expiresAt" class="text-xs opacity-80 mt-1">Hết hạn: {{ n.expiresAt | date:'short' }}</div>
          </div>
        </div>
      </div>
      <ng-template #emptyState>
        <div class="text-sm text-slate-500 py-4">Chưa có thông báo.</div>
      </ng-template>
    </div>
  `,
})
export class NotificationsComponent {
  list: any[] = [];

  constructor(private storage: StorageService, public ui: UiService) {
    this.reload();
    // subscribe to changes by polling signals (simple) — reload when storage.notifications changes
    // since signals are not directly observable here, poll on interval to pick updates quickly
    setInterval(() => this.reload(), 3000);
  }

  reload() {
    try {
      const all = this.storage.notifications() || [];
      const now = Date.now();
      this.list = all.filter((n: any) => {
        if (!n) return false;
        if (n.expiresAt) {
          const t = new Date(n.expiresAt).getTime();
          return !isNaN(t) && t > now;
        }
        return true;
      }).sort((a: any,b: any)=> (a.createdAt && b.createdAt) ? (new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) : 0);
    } catch (e) { this.list = []; }
  }

  // choose readable text color depending on background
  textColor(bg: string | undefined) {
    if (!bg) return '#0f172a';
    try {
      // simple check for dark hex
      if (bg.startsWith('#')) {
        const hex = bg.replace('#','');
        const r = parseInt(hex.substring(0,2),16);
        const g = parseInt(hex.substring(2,4),16);
        const b = parseInt(hex.substring(4,6),16);
        const yiq = (r*299 + g*587 + b*114)/1000;
        return yiq >= 150 ? '#0f172a' : '#ffffff';
      }
    } catch {}
    return '#0f172a';
  }
}
