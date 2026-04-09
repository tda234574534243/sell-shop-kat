import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UiService } from '../../services/ui.service';
import { CartService } from '../../services/cart.service';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { StorageService } from '../../services/storage.service';


@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <header class="bg-white shadow-sm border-b">
      <div class="max-w-7xl mx-auto px-4 py-3 flex items-center gap-6">
        <div class="flex items-center gap-3">
          <a routerLink="/" class="flex items-center gap-3">
            <div class="w-10 h-10 bg-indigo-600 text-white rounded-lg flex items-center justify-center font-bold">ES</div>
            <div class="hidden sm:block">
              <div class="text-lg font-bold text-slate-800">E-Shop</div>
              <div class="text-xs text-slate-400">Góc mua sắm tiện lợi</div>
            </div>
          </a>
        </div>

        <div class="flex-1">
          <div class="relative max-w-2xl mx-auto">
            <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M21 21l-4.35-4.35" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path><circle cx="11" cy="11" r="6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></circle></svg>
            <input
              placeholder="Tìm sản phẩm, thương hiệu..."
              class="w-full rounded-full border border-slate-200 px-10 py-2 text-sm shadow-sm focus:ring-1 focus:ring-indigo-500"
              (input)="onSearch($any($event.target).value)"
            />
          </div>
        </div>

        <div class="flex items-center gap-4">
          <div class="relative">
            <button (click)="toggleNotif()" class="p-2 hover:bg-slate-100 rounded-md">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <span *ngIf="activeNotifs.length > 0" class="absolute -top-1 -right-1 bg-red-500 text-white rounded-full text-xs px-1">{{ activeNotifs.length }}</span>
            </button>
            <div *ngIf="notifOpen" class="absolute right-0 mt-2 w-80 bg-white border rounded shadow-lg z-50">
              <div *ngIf="activeNotifs.length === 0" class="p-3 text-sm">Không có thông báo mới.</div>
              <div *ngFor="let n of activeNotifs" class="flex items-start gap-3 p-3 border-b">
                <a href="#" (click)="openNotification(n, $event)" class="flex items-start gap-3 flex-1">
                  <div *ngIf="n.imageUrl" class="w-12 h-12 overflow-hidden rounded">
                    <img [src]="n.imageUrl" class="w-full h-full object-cover" />
                  </div>
                  <div class="flex-1">
                    <div class="font-medium">{{ n.title }}</div>
                    <div class="text-xs text-slate-500">{{ n.body }}</div>
                    <div *ngIf="n.expiresAt" class="text-2xs text-slate-400 mt-1">Hết hạn: {{ n.expiresAt | date:'short' }}</div>
                  </div>
                </a>
              </div>
            </div>
          </div>

          <button (click)="ui.toggleCart()" class="relative p-2 hover:bg-slate-100 rounded-md">
            <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 13L6 19a2 2 0 002 2h8a2 2 0 002-2l-1-6" />
            </svg>
            <span class="absolute -top-1 -right-1 bg-red-500 text-white rounded-full text-xs px-1.5" *ngIf="cart.totalQuantity() > 0">{{ cart.totalQuantity() }}</span>
          </button>

          <div class="relative">
            <ng-container *ngIf="auth.currentUser(); else anon">
              <button (click)="toggleProfile()" class="flex items-center gap-2 p-1 rounded hover:bg-slate-100">
                <ng-container *ngIf="userAvatar(); else initial">
                  <img [src]="userAvatar()" class="w-9 h-9 rounded-full object-cover border border-slate-100" alt="avatar" />
                </ng-container>
                <ng-template #initial>
                  <div class="w-9 h-9 bg-indigo-500 text-white rounded-full flex items-center justify-center text-sm">{{ (auth.currentUser()?.email || '').charAt(0) | uppercase }}</div>
                </ng-template>
              </button>
              <div *ngIf="profileOpen" (click)="$event.stopPropagation()" class="absolute right-0 mt-2 w-56 bg-white border rounded shadow-lg z-50 text-sm">
                <div class="p-3 border-b">
                  <div class="font-medium">{{ auth.currentUser()?.email }}</div>
                  <div class="text-xs text-slate-500">Role: {{ auth.currentUser()?.role }}</div>
                </div>
                <div class="p-2">
                  <ng-container *ngIf="auth.currentUser()?.role === 'ADMIN'; else userProfile">
                    <a (click)="goToProfile($event)" class="block px-2 py-1 hover:bg-slate-100 rounded cursor-pointer">Hồ sơ</a>
                    <a routerLink="/admin" class="block px-2 py-1 hover:bg-slate-100 rounded">Quản trị</a>
                  </ng-container>
                  <ng-template #userProfile>
                    <a (click)="goToProfile($event)" class="block px-2 py-1 hover:bg-slate-100 rounded">Hồ sơ</a>
                  </ng-template>
                  <button class="w-full text-left px-2 py-1 mt-2 text-red-600" (click)="logout()">Đăng xuất</button>
                </div>
              </div>
            </ng-container>
            <ng-template #anon>
              <div class="flex items-center gap-2">
                <a routerLink="/login" class="text-sm text-indigo-600">Đăng nhập</a>
                <a routerLink="/register" class="text-sm text-slate-600">Đăng ký</a>
              </div>
            </ng-template>
          </div>
        </div>
      </div>
    </header>
  `,
})
export class HeaderComponent {
  private searchDebounce: any;
  profileOpen = false;
  notifOpen = false;
  constructor(public ui: UiService, public cart: CartService, private router: Router, public auth: AuthService, private storage: StorageService) {}

  get activeNotifs() {
    try {
      const all = this.storage.notifications() || [];
      const now = Date.now();
      return all.filter((n: any) => {
        if (!n) return false;
        if (n.expiresAt) {
          const t = new Date(n.expiresAt).getTime();
          return !isNaN(t) && t > now;
        }
        return true;
      });
    } catch (e) { return []; }
  }

  openNotification(n: any, e: Event) {
    e.preventDefault();
    e.stopPropagation();
    this.notifOpen = false;
    try { this.router.navigate(['/notification', n.id]); } catch {}
  }

  userAvatar() {
    const s = this.auth.currentUser();
    if (!s) return null;
    try {
      const users = (window as any).localStorage ? JSON.parse(localStorage.getItem('ts_users') || '[]') : [];
      const u = users.find((x: any) => x.id === s.id);
      return u?.avatar || null;
    } catch { return null; }
  }

  onSearch(value: string) {
    clearTimeout(this.searchDebounce);
    this.searchDebounce = setTimeout(() => {
      // navigate to search with query param
      this.router.navigate(['/search'], { queryParams: { q: value } });
    }, 350);
  }

  toggleProfile() { this.profileOpen = !this.profileOpen; this.notifOpen = false; }
  toggleNotif() { this.notifOpen = !this.notifOpen; this.profileOpen = false; }

  logout() { this.auth.logout(); this.profileOpen = false; }

  goToProfile(e: Event) {
    e.preventDefault();
    e.stopPropagation();
    this.profileOpen = false;
    try { this.router.navigate(['/profile']); } catch {}
  }
}
