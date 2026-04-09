import { Injectable, signal, computed, effect, inject } from '@angular/core';
import { CartItem } from '../models/cart-item';
import { Product } from '../models/product';
import { ToastService } from './toast.service';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  // items signal
  items = signal<CartItem[]>([]);

  // total amount computed
  total = computed(() =>
    this.items().reduce((sum, it) => sum + it.product.price * it.quantity, 0)
  );

  // VAT 10%
  vat = computed(() => Math.round(this.total() * 0.1));

  // final total (without shipping)
  finalTotal = computed(() => Math.round(this.total() + this.vat()));

  // total quantity
  totalQuantity = computed(() =>
    this.items().reduce((sum, it) => sum + it.quantity, 0)
  );

  // inject toast service lazily
  private toast = inject(ToastService);

  constructor() {
    // load from localStorage
    try {
      const raw = localStorage.getItem('cart_v1');
      if (raw) {
        const parsed: CartItem[] = JSON.parse(raw);
        this.items.set(parsed || []);
      }
    } catch (e) {
      console.warn('Failed to parse cart from localStorage', e);
    }

    // persist whenever items change
    effect(() => {
      try {
        localStorage.setItem('cart_v1', JSON.stringify(this.items()));
      } catch (e) {
        console.warn('Failed to write cart to localStorage', e);
      }
    });
  }

  add(product: Product, quantity = 1) {
    const current = this.items();
    const idx = current.findIndex((i) => i.product.id === product.id);
    if (idx > -1) {
      const copy = current.slice();
      const nextQty = Math.min(product.stock, copy[idx].quantity + quantity);
      copy[idx] = { ...copy[idx], quantity: nextQty };
      this.items.set(copy);
    } else {
      this.items.set([...current, { product, quantity: Math.min(quantity, product.stock) }]);
    }
    // feedback: vibrate if available and show toast
    try {
      if (navigator && 'vibrate' in navigator) {
        // @ts-ignore
        navigator.vibrate(50);
      }
    } catch {}
    try { this.toast.show(`${product.name} đã được thêm vào giỏ.`); } catch {}
  }

  remove(productId: string) {
    this.items.set(this.items().filter((i) => i.product.id !== productId));
  }

  updateQuantity(productId: string, quantity: number) {
    const copy = this.items().map((i) =>
      i.product.id === productId ? { ...i, quantity: Math.max(1, Math.min(i.product.stock, quantity)) } : i
    );
    this.items.set(copy);
  }

  clear() {
    this.items.set([]);
  }
}
