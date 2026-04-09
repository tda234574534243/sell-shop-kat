import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { StorageService } from './storage.service';

export interface SessionUser { id: number; email: string; role: string }

@Injectable({ providedIn: 'root' })
export class AuthService {
  currentUser = signal<SessionUser | null>(null);

  constructor(private storage: StorageService, private router: Router) {
    // initialize from sessionStorage
    try {
      const raw = sessionStorage.getItem('currentUser');
      if (raw) this.currentUser.set(JSON.parse(raw));
    } catch {}
  }

  async login(email: string, password: string): Promise<boolean> {
    const u = await this.storage.login(email, password);
    if (u) {
      const sess: SessionUser = { id: u.id, email: u.email, role: u.role };
      this.currentUser.set(sess);
      try { sessionStorage.setItem('currentUser', JSON.stringify(sess)); } catch {}
      // navigate after successful login
      try {
        if (u.role === 'ADMIN') this.router.navigate(['/admin']);
        else this.router.navigate(['/']);
      } catch {}
      return true;
    }
    return false;
  }

  async register(payload: { email: string; password: string; name?: string }): Promise<any> {
    const u = await this.storage.register({ email: payload.email, password: payload.password, role: 'USER', name: payload.name || '' });
    if (!u) return null;
    const sess: SessionUser = { id: u.id, email: u.email, role: u.role };
    this.currentUser.set(sess);
    try { sessionStorage.setItem('currentUser', JSON.stringify(sess)); } catch {}
    try { this.router.navigate(['/']); } catch {}
    return u;
  }

  async logout() {
    await this.storage.logout();
    this.currentUser.set(null);
    try { sessionStorage.removeItem('currentUser'); } catch {}
    this.router.navigate(['/']);
  }
}
