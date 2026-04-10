import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { CheckoutComponent } from './components/checkout/checkout.component';
import { LoginComponent } from './components/auth/login.component';
import { RegisterComponent } from './components/auth/register.component';
import { authGuard, adminGuard } from './guards/auth.guard';
import { AdminLayoutComponent } from './admin/admin-layout.component';
import { AdminHomeComponent } from './admin/dashboard/admin-home.component';
import { AdminProductsComponent } from './admin/products/products.component';
import { AdminUsersComponent } from './admin/users/users.component';
import { AdminCommentsComponent } from './admin/comments/comments.component';
import { AdminNotificationsComponent } from './admin/notifications/notifications.component';
import { AdminOrdersComponent } from './admin/orders/admin-orders.component';
import { AdminInvoicesComponent } from './admin/invoices/admin-invoices.component';
import { AdminVouchersComponent } from './admin/vouchers/vouchers.component';
import { AdminAnalyticsComponent } from './admin/analytics/admin-analytics.component';
import { InvoicePrintComponent } from './components/invoice-print/invoice-print.component';
import { ProductDetailComponent } from './components/product-detail/product-detail.component';
import { SearchComponent } from './components/search/search.component';
import { ProfileComponent } from './components/profile/profile.component';
import { NotificationDetailComponent } from './components/notification-detail/notification-detail.component';
import { ProductListComponent } from './components/product-list/product-list.component';
import { FavoritesComponent } from './components/favorites/favorites.component';
import { AboutComponent } from './components/about/about.component';
import { ContactComponent } from './components/contact/contact.component';
import { NotFoundComponent } from './components/not-found/not-found.component';

export const appRoutes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'products', component: ProductListComponent },
  { path: 'favorites', component: FavoritesComponent },
  { path: 'about', component: AboutComponent },
  { path: 'contact', component: ContactComponent },
  { path: 'checkout', component: CheckoutComponent, canActivate: [authGuard] },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'product/:id', component: ProductDetailComponent },
  { path: 'notification/:id', component: NotificationDetailComponent },
  { path: 'search', component: SearchComponent },
  { path: 'profile', component: ProfileComponent, canActivate: [authGuard] },
  {
    path: 'admin', component: AdminLayoutComponent, children: [
      { path: '', component: AdminHomeComponent },
      { path: 'products', component: AdminProductsComponent },
      { path: 'users', component: AdminUsersComponent },
      { path: 'comments', component: AdminCommentsComponent },
      { path: 'notifications', component: AdminNotificationsComponent },
      { path: 'orders', component: AdminOrdersComponent },
      { path: 'vouchers', component: AdminVouchersComponent },
      { path: 'invoices', component: AdminInvoicesComponent },
      { path: 'analytics', component: AdminAnalyticsComponent },
    ]
  },
  { path: 'invoice/:id', component: InvoicePrintComponent },
  { path: '**', component: NotFoundComponent }
];
