import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class UiService {
  cartOpen = signal(false);
  notificationsOpen = signal(false);

  toggleCart() {
    this.cartOpen.update(v => !v);
  }

  openCart() {
    this.cartOpen.set(true);
  }

  closeCart() {
    this.cartOpen.set(false);
  }

  toggleNotifications() {
    this.notificationsOpen.update(v => !v);
  }

  openNotifications() {
    this.notificationsOpen.set(true);
  }

  closeNotifications() {
    this.notificationsOpen.set(false);
  }
}
