import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AdminSidebarComponent } from './admin-sidebar.component';
import { StorageService } from '../services/storage.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, AdminSidebarComponent],
  template: `
    <div class="min-h-screen flex bg-slate-900 text-slate-100">
      <app-admin-sidebar></app-admin-sidebar>
      <div class="flex-1 p-6">
        <div class="bg-slate-800 p-4 rounded">
          <router-outlet></router-outlet>
        </div>
      </div>
    </div>
  `,
})
export class AdminLayoutComponent {
  constructor(public storage: StorageService) {}
}
