import { Injectable, signal, Signal } from '@angular/core';
import { ImageStorageService } from './image-storage.service';
import { User } from '../models/user';
import { Category } from '../models/category';
import { ProductSQL } from '../models/product-sql';
import { Order } from '../models/order';
import { OrderDetail } from '../models/order-detail';
import { Review } from '../models/review';
import { Contact } from '../models/contact';
import { Voucher } from '../models/voucher';

type KeyName =
  | 'ts_users'
  | 'ts_categories'
  | 'ts_products'
  | 'ts_orders'
  | 'ts_order_details'
  | 'ts_reviews'
  | 'ts_contacts'
  | 'ts_notifications'
  | 'ts_vouchers'
  | 'ts_admin_logs';

@Injectable({ providedIn: 'root' })
export class StorageService {
  // Signals for collections
  users = signal<User[]>([]);
  categories = signal<Category[]>([]);
  products = signal<ProductSQL[]>([]);
  orders = signal<Order[]>([]);
  orderDetails = signal<OrderDetail[]>([]);
  reviews = signal<Review[]>([]);
  contacts = signal<Contact[]>([]);
  notifications = signal<any[]>([]);
  vouchers = signal<Voucher[]>([]);
  adminLogs = signal<any[]>([]);

  constructor(private imageStore: ImageStorageService) {
    this.initDatabase();
  }

  // safe parse
  private safeParse<T>(raw: string | null): T | null {
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch (e) {
      console.warn('safeParse failed', e);
      return null;
    }
  }

  private readKey<T>(key: KeyName): T[] {
    const raw = localStorage.getItem(key);
    const parsed = this.safeParse<T[]>(raw);
    return parsed || [];
  }

  private writeKey<T>(key: KeyName, data: T[]) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      console.error('writeKey failed', e);
      // rethrow so callers can handle persistence failures (e.g., quota exceeded)
      throw e;
    }
  }

  // initialize seed data if empty
  initDatabase(): Promise<void> {
    return new Promise((resolve) => {
      // users
      if (!localStorage.getItem('ts_users')) {
        const seedUsers: User[] = [
          { id: 1, email: 'admin@techstore.com', passwordHash: btoa('admin123'), role: 'ADMIN', name: 'Admin', createdAt: new Date().toISOString() },
          { id: 2, email: 'customer@gmail.com', passwordHash: btoa('customer123'), role: 'USER', name: 'Customer', createdAt: new Date().toISOString() },
        ];
        this.writeKey('ts_users', seedUsers);
      }

      if (!localStorage.getItem('ts_categories')) {
        const seedCats: Category[] = [
          { id: 1, name: 'Laptop' },
          { id: 2, name: 'Smartphone' },
          { id: 3, name: 'Accessories' },
        ];
        this.writeKey('ts_categories', seedCats);
      }

      if (!localStorage.getItem('ts_products')) {
        const seedProducts: ProductSQL[] = [];
        // create 10 products across 3 categories
        for (let i = 1; i <= 10; i++) {
          const categoryId = i <= 4 ? 1 : i <= 7 ? 2 : 3;
          seedProducts.push({
            id: i,
            name: `Product ${i}`,
            description: `Description for product ${i}`,
            price: 1000000 * (i + 1),
            categoryId,
            brand: categoryId === 1 ? 'BrandA' : categoryId === 2 ? 'BrandB' : 'BrandC',
            imageUrl: `https://via.placeholder.com/400x300?text=Product+${i}`,
            stock: 10 + i,
            specs: { cpu: 'Intel', ram: '8GB', gpu: 'Integrated', screen: '14"' },
          });
        }
        this.writeKey('ts_products', seedProducts);
      }

      // ensure other keys exist
      if (!localStorage.getItem('ts_orders')) this.writeKey('ts_orders', []);
      if (!localStorage.getItem('ts_order_details')) this.writeKey('ts_order_details', []);
      if (!localStorage.getItem('ts_reviews')) this.writeKey('ts_reviews', []);
      if (!localStorage.getItem('ts_contacts')) this.writeKey('ts_contacts', []);
      if (!localStorage.getItem('ts_notifications')) this.writeKey('ts_notifications', []);
      if (!localStorage.getItem('ts_vouchers')) this.writeKey('ts_vouchers', []);
      if (!localStorage.getItem('ts_admin_logs')) this.writeKey('ts_admin_logs', []);

      // load into signals
      // ensure there is always an admin user
      try {
        const users = this.readKey<User>('ts_users');
        let admin = users.find(u => u.role === 'ADMIN');
        if (!admin) {
          const nextId = users.length ? Math.max(...users.map(u => u.id)) + 1 : 1;
          admin = { id: nextId, email: 'admin@techstore.com', passwordHash: btoa('admin123'), role: 'ADMIN', name: 'Admin', createdAt: new Date().toISOString() };
          users.push(admin);
          this.writeKey('ts_users', users);
        }

        // if there's no session user, auto-login the admin for convenience (dev mode)
        try {
          const cur = sessionStorage.getItem('currentUser');
          if (!cur && admin) {
            const session = { id: admin.id, email: admin.email, role: admin.role };
            try { sessionStorage.setItem('currentUser', JSON.stringify(session)); } catch {}
          }
        } catch {}
      } catch (e) { /* ignore */ }
      this.reloadAllSignals();
      // try migrating existing embedded images into IndexedDB to avoid localStorage quota issues
      try { this.migrateProductImages().catch(() => {}); } catch {}
      resolve();
    });
  }

  // reload all signals from storage
  reloadAllSignals() {
    this.users.set(this.readKey<User>('ts_users'));
    this.categories.set(this.readKey<Category>('ts_categories'));
    this.products.set(this.readKey<ProductSQL>('ts_products'));
    this.orders.set(this.readKey<Order>('ts_orders'));
    this.orderDetails.set(this.readKey<OrderDetail>('ts_order_details'));
    this.reviews.set(this.readKey<Review>('ts_reviews'));
    this.contacts.set(this.readKey<Contact>('ts_contacts'));
    this.notifications.set(this.readKey<any>('ts_notifications'));
    this.vouchers.set(this.readKey<Voucher>('ts_vouchers'));
    this.adminLogs.set(this.readKey<any>('ts_admin_logs'));
  }

  // migrate embedded data-URL images from ts_products into IndexedDB
  async migrateProductImages(): Promise<void> {
    try {
      const products = this.readKey<any>('ts_products');
      let changed = false;
      for (const p of products) {
        // migrate primary imageUrl if it's a data URL
        if (p.imageUrl && typeof p.imageUrl === 'string' && p.imageUrl.startsWith('data:')) {
          try {
            const id = await this.imageStore.save(p.imageUrl);
            p.imageUrl = `idb://${id}`;
            changed = true;
          } catch (e) { console.warn('migrate imageUrl failed', e); }
        }
        // migrate images array entries
        if (Array.isArray(p.images) && p.images.length) {
          for (let i = 0; i < p.images.length; i++) {
            const it = p.images[i];
            if (typeof it === 'string' && it.startsWith('data:')) {
              try {
                const id = await this.imageStore.save(it);
                p.images[i] = `idb://${id}`;
                changed = true;
              } catch (e) { console.warn('migrate images failed', e); }
            }
          }
        }
      }
      if (changed) {
        this.writeKey('ts_products', products);
        this.reloadSignalForKey('ts_products');
      }
    } catch (e) { console.warn('migrateProductImages failed', e); }
  }

  // Generic CRUD
  async getAll<T>(key: KeyName): Promise<T[]> {
    return Promise.resolve(this.readKey<T>(key));
  }

  async getById<T extends { id: number }>(key: KeyName, id: number): Promise<T | null> {
    const data = this.readKey<T>(key);
    return Promise.resolve(data.find((d) => d.id === id) || null);
  }

  // save: if data.id exists and >0 then update, else create with auto-increment id
  async save<T extends { id?: number }>(key: KeyName, data: T): Promise<T> {
    const arr = this.readKey<any>(key);
    if (data.id && data.id > 0) {
      const idx = arr.findIndex((x: any) => x.id === data.id);
      if (idx > -1) arr[idx] = { ...arr[idx], ...data };
      else arr.push({ ...data });
    } else {
      const nextId = arr.length ? Math.max(...arr.map((x: any) => x.id)) + 1 : 1;
      // assign id
      // @ts-ignore
      data.id = nextId;
      arr.push({ ...data });
    }
    this.writeKey(key, arr);
    this.reloadSignalForKey(key);
    return Promise.resolve(data as T);
  }

  // delete by id
  async delete(key: KeyName, id: number): Promise<boolean> {
    const arr = this.readKey<any>(key);
    const idx = arr.findIndex((x: any) => x.id === id);
    if (idx === -1) return Promise.resolve(false);
    arr.splice(idx, 1);
    this.writeKey(key, arr);
    this.reloadSignalForKey(key);
    return Promise.resolve(true);
  }

  private reloadSignalForKey(key: KeyName) {
    switch (key) {
      case 'ts_users': this.users.set(this.readKey<User>(key)); break;
      case 'ts_categories': this.categories.set(this.readKey<Category>(key)); break;
      case 'ts_products': this.products.set(this.readKey<ProductSQL>(key)); break;
      case 'ts_orders': this.orders.set(this.readKey<Order>(key)); break;
      case 'ts_order_details': this.orderDetails.set(this.readKey<OrderDetail>(key)); break;
      case 'ts_reviews': this.reviews.set(this.readKey<Review>(key)); break;
      case 'ts_contacts': this.contacts.set(this.readKey<Contact>(key)); break;
      case 'ts_notifications': this.notifications.set(this.readKey<any>(key)); break;
      case 'ts_vouchers': this.vouchers.set(this.readKey<Voucher>(key)); break;
      case 'ts_admin_logs': this.adminLogs.set(this.readKey<any>(key)); break;
    }
  }

  // join-like function
  async getProductsWithCategory(): Promise<(ProductSQL & { category: Category | null })[]> {
    const products = this.readKey<ProductSQL>('ts_products');
    const categories = this.readKey<Category>('ts_categories');
    const map = new Map(categories.map(c => [c.id, c]));
    const result = products.map(p => ({ ...p, category: map.get(p.categoryId) || null }));
    return Promise.resolve(result);
  }

  // synchronous helper to get best selling products by total quantity sold
  getBestSellingProducts(limit = 8): ProductSQL[] {
    const products = this.readKey<ProductSQL>('ts_products');
    const orderDetails = this.readKey<any>('ts_order_details');

    // accumulate sold quantities per productId
    const map = new Map<number, number>();
    for (const od of orderDetails) {
      const pid = od.productId;
      const qty = od.quantity || 0;
      map.set(pid, (map.get(pid) || 0) + qty);
    }

    // attach sold count to each product
    const productsWithCount = products.map(p => ({ p, sold: map.get(p.id) || 0 }));

    // sort by sold desc then by id
    productsWithCount.sort((a, b) => b.sold - a.sold || a.p.id - b.p.id);

    return productsWithCount.slice(0, limit).map(x => x.p);
  }

  // Auth functions
  async login(email: string, password: string): Promise<User | null> {
    const users = this.readKey<User>('ts_users');
    const found = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!found) return Promise.resolve(null);
    // compare password with stored passwordHash (we used btoa during seed)
    try {
      const passHash = btoa(password);
      if (passHash === found.passwordHash) {
        // store session
        const session = { id: found.id, email: found.email, role: found.role };
        try { sessionStorage.setItem('currentUser', JSON.stringify(session)); } catch {}
        return Promise.resolve(found);
      }
      return Promise.resolve(null);
    } catch (e) {
      return Promise.resolve(null);
    }
  }

  async register(user: Omit<User, 'id' | 'createdAt' | 'passwordHash'> & { password: string }): Promise<User | null> {
    // prevent duplicate email
    const users = this.readKey<User>('ts_users');
    const exists = users.find(u => u.email.toLowerCase() === user.email.toLowerCase());
    if (exists) {
      return Promise.resolve(null);
    }

    // password will be stored in passwordHash; ensure default role
    const toSave: any = { ...user };
    if (!toSave.role) toSave.role = 'USER';
    toSave.passwordHash = btoa(user.password);
    delete toSave.password;
    toSave.createdAt = new Date().toISOString();
    const saved = await this.save<User>('ts_users', toSave);
    return saved;
  }

  async logout(): Promise<void> {
    try { sessionStorage.removeItem('currentUser'); } catch {}
    return Promise.resolve();
  }

  async logAdminAction(action: string, details?: string) {
    try {
      const logs = this.readKey<any>('ts_admin_logs');
      const now = new Date().toISOString();
      logs.push({ id: logs.length ? Math.max(...logs.map((x: any) => x.id)) + 1 : 1, action, details: details || '', createdAt: now });
      this.writeKey('ts_admin_logs', logs);
      this.adminLogs.set(logs);
    } catch (e) {
      console.error('Failed to log admin action', e);
    }
  }

  async getAdminLogs(): Promise<any[]> {
    return Promise.resolve(this.readKey<any>('ts_admin_logs'));
  }

  // placeOrder transaction-like
  async placeOrder(orderData: { userId: number; shipping: number }, items: { productId: number; quantity: number; price: number }[]): Promise<Order | null> {
    // read current arrays
    const products = this.readKey<ProductSQL>('ts_products');
    const orders = this.readKey<Order>('ts_orders');
    const orderDetails = this.readKey<OrderDetail>('ts_order_details');

    // check stock
    for (const it of items) {
      const p = products.find(pr => pr.id === it.productId);
      if (!p || p.stock < it.quantity) {
        return Promise.reject(new Error(`Insufficient stock for product ${it.productId}`));
      }
    }

    // compute totals
    const subtotal = items.reduce((s, it) => s + it.quantity * it.price, 0);
    const vat = Math.round(subtotal * 0.1);
    const total = subtotal + vat + (orderData.shipping || 0);

    // transaction state backup
    const productsBackup = JSON.parse(JSON.stringify(products));
    const ordersBackup = JSON.parse(JSON.stringify(orders));
    const odBackup = JSON.parse(JSON.stringify(orderDetails));

    try {
      // create order
      const orderId = orders.length ? Math.max(...orders.map(o => o.id)) + 1 : 1;
      const newOrder: Order = { id: orderId, userId: orderData.userId, total, vat, shipping: orderData.shipping || 0, status: 'pending', createdAt: new Date().toISOString() };
      orders.push(newOrder);

      // create order details and update product stock
      let odId = orderDetails.length ? Math.max(...orderDetails.map(o => o.id)) + 1 : 1;
      for (const it of items) {
        const p = products.find(pr => pr.id === it.productId)!;
        // reduce stock
        p.stock = p.stock - it.quantity;
        // create order detail
        const od: OrderDetail = { id: odId++, orderId, productId: it.productId, quantity: it.quantity, price: it.price };
        orderDetails.push(od);
      }

      // persist
      this.writeKey('ts_products', products);
      this.writeKey('ts_orders', orders);
      this.writeKey('ts_order_details', orderDetails);

      // reload signals
      this.reloadSignalForKey('ts_products');
      this.reloadSignalForKey('ts_orders');
      this.reloadSignalForKey('ts_order_details');

      return Promise.resolve(newOrder);
    } catch (e) {
      // rollback
      try { this.writeKey('ts_products', productsBackup); this.writeKey('ts_orders', ordersBackup); this.writeKey('ts_order_details', odBackup); this.reloadAllSignals(); } catch (err) {}
      return Promise.reject(e);
    }
  }

  // helper to get current session user
  getCurrentSession(): { id: number; email: string; role: string } | null {
    try {
      const raw = sessionStorage.getItem('currentUser');
      if (!raw) return null;
      return JSON.parse(raw);
    } catch { return null; }
  }

}
