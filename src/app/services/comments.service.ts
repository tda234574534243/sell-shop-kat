import { Injectable } from '@angular/core';
import { ProductComment } from '../models/comment';

@Injectable({ providedIn: 'root' })
export class CommentsService {
  storageKey(productId: string) { return `comments:${productId}`; }

  async getAll(productId: string): Promise<ProductComment[]> {
    try {
      const raw = localStorage.getItem(this.storageKey(productId));
      if (!raw) return [];
      return JSON.parse(raw) as ProductComment[];
    } catch { return []; }
  }

  async saveAll(productId: string, list: ProductComment[]) {
    try { localStorage.setItem(this.storageKey(productId), JSON.stringify(list)); } catch {}
  }

  async add(productId: string, payload: Omit<ProductComment, 'id' | 'createdAt' | 'editedAt'>) {
    const list = await this.getAll(productId);
    const item: ProductComment = {
      ...payload,
      id: String(Date.now()) + Math.random().toString(36).slice(2, 8),
      createdAt: new Date().toISOString(),
    } as ProductComment;
    list.unshift(item);
    await this.saveAll(productId, list);
    return item;
  }

  async update(productId: string, id: string, patch: Partial<ProductComment>) {
    const list = await this.getAll(productId);
    const idx = list.findIndex(c => c.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...patch, editedAt: new Date().toISOString() };
    await this.saveAll(productId, list);
    return list[idx];
  }

  async remove(productId: string, id: string) {
    const list = await this.getAll(productId);
    const filtered = list.filter(c => c.id !== id);
    await this.saveAll(productId, filtered);
    return true;
  }
}
