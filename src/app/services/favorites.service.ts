import { Injectable, signal } from '@angular/core';
import { ProductSQL } from '../models/product-sql';

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  // store favorite product ids
  private favs = signal<number[]>([]);

  constructor() {
    try {
      const raw = localStorage.getItem('ts_favorites');
      if (raw) this.favs.set(JSON.parse(raw));
    } catch {}
  }

  private persist() {
    try { localStorage.setItem('ts_favorites', JSON.stringify(this.favs())); } catch {}
  }

  toggle(productId: number) {
    const arr = this.favs();
    if (arr.includes(productId)) {
      this.favs.set(arr.filter(id => id !== productId));
    } else {
      this.favs.set([...arr, productId]);
    }
    this.persist();
  }

  isFavorite(productId: number) {
    return this.favs().includes(productId);
  }

  getFavorites(): number[] {
    return this.favs();
  }
}
