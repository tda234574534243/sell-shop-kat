import { Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HeaderComponent } from './components/header/header.component';
import { CartSidebarComponent } from './components/cart-sidebar/cart-sidebar.component';
import { ToastComponent } from './components/toast/toast.component';
import { UiService } from './services/ui.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterModule, HeaderComponent, CartSidebarComponent, ToastComponent],
  templateUrl: './app.component.html',
})
export class AppComponent {
  constructor(public ui: UiService) {}
}
