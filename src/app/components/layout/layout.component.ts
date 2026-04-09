import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from '../header/header.component';
import { NotificationsComponent } from '../notifications/notifications.component';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, HeaderComponent, RouterModule, NotificationsComponent],
  template: `
    <div class="min-h-screen bg-slate-50 text-slate-900 font-inter">
      <app-header></app-header>
      <app-notifications></app-notifications>
      <main class="py-6">
        <div class="max-w-7xl mx-auto px-4">
          <ng-content></ng-content>
        </div>
      </main>
      <footer class="border-t bg-white/5 py-6 mt-8">
        <div class="max-w-7xl mx-auto px-4 text-sm text-slate-400 flex justify-between">
          <div>© 2026 E-Shop. All rights reserved.</div>
          <div>Designed with ♥</div>
        </div>
      </footer>
    </div>
  `,
})
export class LayoutComponent {}
