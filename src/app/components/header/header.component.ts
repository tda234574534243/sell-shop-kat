import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UiService } from '../../services/ui.service';
import { CartService } from '../../services/cart.service';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { StorageService } from '../../services/storage.service';
import { FavoritesService } from '../../services/favorites.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <header class="bg-white shadow-sm border-b">
      <div class="max-w-7xl mx-auto px-4">
        <div class="flex items-center justify-between h-16">
          <!-- Logo -->
          <div class="flex items-center">
            <a routerLink="/" class="text-2xl font-bold text-blue-600">KAT</a>
          </div>

          <!-- Navigation -->
          <nav class="hidden md:flex items-center space-x-8">
            <a routerLink="/" class="text-gray-700 hover:text-blue-600 font-medium transition-colors">Home</a>
            <a routerLink="/products" class="text-gray-700 hover:text-blue-600 font-medium transition-colors">Products</a>
            <a routerLink="/about" class="text-gray-700 hover:text-blue-600 font-medium transition-colors">About</a>
            <a routerLink="/contact" class="text-gray-700 hover:text-blue-600 font-medium transition-colors">Contact</a>
          </nav>

          <!-- Search Bar -->
          <div class="flex-1 max-w-lg mx-8">
            <div class="relative">
              <input
                type="text"
                placeholder="What are you looking for?"
                (input)="onSearch($any($event.target).value)"
                class="w-full pl-4 pr-10 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
              <button class="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                </svg>
              </button>
            </div>
          </div>

          <!-- User Actions -->
          <div class="flex items-center space-x-4">
            <!-- Cart -->
            <button (click)="ui.toggleCart()" class="relative p-2 hover:bg-gray-100 rounded-md transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 13L6 19a2 2 0 002 2h8a2 2 0 002-2l-1-6" />
              </svg>
              <span class="absolute -top-1 -right-1 bg-red-500 text-white rounded-full text-xs px-1.5 min-w-[18px] h-5 flex items-center justify-center" *ngIf="cart.totalQuantity() > 0">{{ cart.totalQuantity() }}</span>
            </button>

            <!-- Notifications -->
            <button (click)="toggleNotifications($event)" class="relative p-2 hover:bg-gray-100 rounded-md transition-colors" aria-label="Notifications">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C8.67 6.165 8 7.388 8 8.75v5.408c0 .414-.162.81-.449 1.107L6 17h5m4 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <span class="absolute -top-1 -right-1 bg-red-500 text-white rounded-full text-[10px] px-1.5 min-w-[18px] h-5 flex items-center justify-center" *ngIf="activeNotifs.length > 0">{{ activeNotifs.length }}</span>
            </button>

            <!-- Favorites -->
            <button routerLink="/favorites" class="relative p-2 hover:bg-gray-100 rounded-md transition-colors" aria-label="Favorites">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 016.364 0L12 7.636l1.318-1.318a4.5 4.5 0 116.364 6.364L12 21.364l-7.682-7.682a4.5 4.5 0 010-6.364z" />
              </svg>
              <span class="absolute -top-1 -right-1 bg-red-500 text-white rounded-full text-xs px-1.5 min-w-[18px] h-5 flex items-center justify-center" *ngIf="favCount() > 0">{{ favCount() }}</span>
            </button>

            <!-- User Menu -->
            <div class="relative">
              <ng-container *ngIf="auth.currentUser(); else anon">
                <button (click)="toggleProfile()" class="flex items-center gap-2 p-1 rounded hover:bg-gray-100 transition-colors">
                  <ng-container *ngIf="userAvatar(); else initial">
                    <img [src]="userAvatar()" class="w-8 h-8 rounded-full object-cover border border-gray-200" alt="avatar" />
                  </ng-container>
                  <ng-template #initial>
                    <div class="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-medium">{{ (auth.currentUser()?.email || '').charAt(0) | uppercase }}</div>
                  </ng-template>
                </button>
                <div *ngIf="profileOpen" (click)="$event.stopPropagation()" class="absolute right-0 mt-2 w-56 bg-white border border-gray-200 rounded-md shadow-lg z-50 text-sm">
                  <div class="p-3 border-b border-gray-200">
                    <div class="font-medium text-gray-900">{{ auth.currentUser()?.email }}</div>
                    <div class="text-xs text-gray-500">Role: {{ auth.currentUser()?.role }}</div>
                  </div>
                  <div class="p-2">
                    <ng-container *ngIf="auth.currentUser()?.role === 'ADMIN'; else userProfile">
                      <a (click)="goToProfile($event)" class="block px-2 py-1 hover:bg-gray-100 rounded cursor-pointer text-gray-700">Profile</a>
                      <a routerLink="/admin" class="block px-2 py-1 hover:bg-gray-100 rounded text-gray-700">Admin Panel</a>
                    </ng-container>
                    <ng-template #userProfile>
                      <a (click)="goToProfile($event)" class="block px-2 py-1 hover:bg-gray-100 rounded cursor-pointer text-gray-700">Profile</a>
                    </ng-template>
                    <button class="w-full text-left px-2 py-1 mt-2 text-red-600 hover:bg-red-50 rounded" (click)="logout()">Logout</button>
                  </div>
                </div>
              </ng-container>
              <ng-template #anon>
                <div class="flex items-center gap-2">
                  <a routerLink="/login" class="text-sm text-blue-600 hover:text-blue-700 font-medium">Login</a>
                  <a routerLink="/register" class="text-sm text-gray-600 hover:text-gray-700 font-medium">Register</a>
                </div>
              </ng-template>
            </div>
          </div>
        </div>
      </div>
    </header>
  `,
  styles: []
})
export class HeaderComponent {
  private searchDebounce: any;
  profileOpen = false;

  constructor(
    public ui: UiService,
    public cart: CartService,
    private router: Router,
    public auth: AuthService,
    private storage: StorageService
    , private favorites: FavoritesService
  ) {}

  get activeNotifs() {
    try {
      const signalNotifs = this.storage.notifications ? this.storage.notifications() : [];
      const raw = localStorage.getItem('ts_notifications');
      const storedNotifs = raw ? JSON.parse(raw) : [];
      const all = signalNotifs.length ? signalNotifs : storedNotifs;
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

  favCount() {
    try { return this.favorites.getFavorites().length || 0; } catch { return 0; }
  }

  onSearch(value: string) {
    clearTimeout(this.searchDebounce);
    this.searchDebounce = setTimeout(() => {
      this.router.navigate(['/search'], { queryParams: { q: value } });
    }, 350);
  }

  toggleProfile() {
    this.profileOpen = !this.profileOpen;
  }

  goToProfile(event: Event) {
    event.preventDefault();
    this.router.navigate(['/profile']);
    this.profileOpen = false;
  }

  logout() {
    this.auth.logout();
    this.profileOpen = false;
  }

  userAvatar() {
    const cur = this.auth.currentUser();
    if (!cur) return null;
    const users = this.storage.users ? this.storage.users() : [];
    const user = users.find((u: any) => u.id === cur.id);
    return user?.avatar || null;
  }

  scrollToNotifications() {
    const el = document.getElementById('notifications-panel');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      this.router.navigate(['/']);
    }
  }

  toggleNotifications(e?: Event) {
    if (e) e.stopPropagation();
    this.ui.toggleNotifications();
  }
}
