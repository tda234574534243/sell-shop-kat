import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export function authGuard() {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.currentUser()) return true;
  return router.parseUrl('/login');
}

export function adminGuard() {
  const auth = inject(AuthService);
  const router = inject(Router);
  const u = auth.currentUser();
  if (!u) return router.parseUrl('/login');
  if (u && u.role === 'ADMIN') return true;
  return router.parseUrl('/');
}
