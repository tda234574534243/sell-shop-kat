import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { signal, computed } from '@angular/core';
import { Product } from '../../models/product';
import { StorageService } from '../../services/storage.service';
import { ImageStorageService } from '../../services/image-storage.service';
import { ProductSQL } from '../../models/product-sql';
import { ProductCardComponent } from '../product-card/product-card.component';
import { formatVND } from '../../utils/format';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <section class="homepage">
      <section class="hero-section">
        <div class="hero-left">
          <ul class="category-menu">
            <li *ngFor="let item of heroCategories">{{ item }}</li>
          </ul>
        </div>

        <div class="hero-right">
          <div class="slide" *ngFor="let b of banners; let i = index" [class.active]="i === currentSlideIndex">
            <div class="hero-banner-content">
              <div class="hero-brand-row">
                <span class="hero-apple"></span>
                <span>{{ b.tag }}</span>
              </div>

              <h1>{{ b.title }}</h1>

              <a [routerLink]="b.notifId ? ['/notification', b.notifId] : ['/products']">{{ b.btnText || 'Shop Now' }} <span>→</span></a>
            </div>

            <div class="hero-phone-visual">
              <div class="phone-large"></div>
              <div class="phone-small"></div>
            </div>
          </div>

          <div class="hero-dots">
            <span
              *ngFor="let b of banners; let i = index"
              [class.active]="i === currentSlideIndex"
              (click)="goToSlide(i)">
            </span>
          </div>
        </div>
      </section>

      <section class="category-section">
        <div class="section-kicker">
          <span class="kicker-bar"></span>
          <span class="section-tag">Categories</span>
        </div>

        <div class="section-header-row">
          <h2>Browse By Category</h2>

          <div class="round-arrows">
            <button>←</button>
            <button>→</button>
          </div>
        </div>

        <div class="category-grid">
          <a class="category-box" *ngFor="let category of browseCategories()" [routerLink]="['/products']" [queryParams]="{ category: category.name }">
            <div class="category-icon">{{ category.icon }}</div>
            <div class="category-name">{{ category.name }}</div>
          </a>
        </div>
      </section>

      <section class="best-selling-section">
        <div class="section-kicker">
          <span class="kicker-bar"></span>
          <span class="section-tag">This Month</span>
        </div>

        <div class="section-header-row">
          <h2>Best Selling Products</h2>
          <button class="view-all-btn" routerLink="/products">View All</button>
        </div>

        <div class="product-grid four-cols">
          <div
            class="product-card"
            *ngFor="let product of bestSellingProducts(); let i = index"
            [routerLink]="['/product', product.id]"
          >
            <div class="product-image-box">
              <div class="product-actions">
                <span>♡</span>
                <span>👁</span>
              </div>

              <div class="product-badge">
                <img [src]="getDisplaySrc(product.image)" [alt]="product.name">
              </div>
            </div>

            <h4>{{ product.name }}</h4>

            <p class="price-row">
              <span class="new-price">{{ format(product.priceEffective || product.price) }}</span>
              <span class="old-price" *ngIf="product.oldPrice">{{ format(product.oldPrice) }}</span>
            </p>

            <p class="rating-row">★★★★★ <span>{{ product.rating }}</span></p>
          </div>
        </div>
      </section>

      <div class="center-btn">
        <button class="view-all-btn" routerLink="/products">View All Products</button>
      </div>

      <section class="promo-banner-section">
        <div class="promo-content">
          <p class="promo-small">Music</p>
          <h2>{{ promoProduct?.name || 'Party On The Go' }}</h2>

          <div class="countdown-row">
            <div class="countdown-circle">{{ countdown.days }} <span>Days</span></div>
            <div class="countdown-circle">{{ countdown.hours }} <span>Hours</span></div>
            <div class="countdown-circle">{{ countdown.minutes }} <span>Minutes</span></div>
            <div class="countdown-circle">{{ countdown.seconds }} <span>Seconds</span></div>
          </div>

          <button class="buy-now-btn" [routerLink]="promoProduct ? ['/product', promoProduct.id] : ['/products']">Buy Now!</button>
        </div>

        <div class="promo-speaker-wrap">
          <div class="promo-speaker-shadow"></div>
          <div class="promo-speaker">
            <img *ngIf="promoProduct?.promoImage || promoProduct?.imageUrl" [src]="getDisplaySrc(promoProduct?.promoImage || promoProduct?.imageUrl)" class="w-full h-full object-cover" />
            <div *ngIf="!promoProduct?.promoImage && !promoProduct?.imageUrl" class="speaker-logo">JBL</div>
          </div>
        </div>
      </section>

      <section class="explore-section">
        <div class="section-kicker">
          <span class="kicker-bar"></span>
          <span class="section-tag">Our Products</span>
        </div>

        <div class="section-header-row">
          <h2>Explore Our Products</h2>

          <div class="round-arrows">
            <button>←</button>
            <button>→</button>
          </div>
        </div>

        <div class="product-grid four-cols explore-grid">
          <div
            class="product-card"
            *ngFor="let product of exploreProducts(); let i = index"
            [routerLink]="['/product', product.id]"
          >
            <div class="product-image-box">
              <div class="product-actions">
                <span>♡</span>
                <span>👁</span>
              </div>

              <div class="sale-badge" *ngIf="product.name === 'Drone' || product.name === 'GP11 Shooter USB Gamepad'">
                NEW
              </div>

              <div class="product-badge">
                <img [src]="getDisplaySrc(product.image)" [alt]="product.name">
              </div>
            </div>

            <h4>{{ product.name }}</h4>

            <p class="price-row">
              <span class="new-price">{{ format(product.priceEffective || product.price) }}</span>
            </p>

            <p class="rating-row">★★★★★ <span>{{ product.rating }}</span></p>
          </div>
        </div>
      </section>

      <section class="new-arrival-section">
        <div class="section-kicker">
          <span class="kicker-bar"></span>
          <span class="section-tag">Featured</span>
        </div>

        <h2>New Arrival</h2>

        <div class="arrival-grid">
          <div class="arrival-left">
            <div class="arrival-content">
              <h3>PlayStation 5</h3>
              <p>Next-gen gaming with ultra-high speed SSD and ray tracing.</p>
              <a href="#">Shop Now</a>
            </div>
            <div class="arrival-ps-shape"></div>
          </div>

          <div class="arrival-right">
            <div class="arrival-top">
              <div class="arrival-content">
                <h3>Gaming Laptop</h3>
                <p>Immerse yourself in a new world of entertainment.</p>
                <a href="#">Shop Now</a>
              </div>
            </div>

            <div class="arrival-bottom-row">
              <div class="arrival-small speakers">
                <div class="arrival-content">
                  <h3>Speakers</h3>
                  <p>Fill your room with high fidelity sound.</p>
                  <a href="#">Shop Now</a>
                </div>
              </div>

              <div class="arrival-small watch">
                <div class="arrival-content">
                  <h3>Smart Watch</h3>
                  <p>Health & connectivity on your wrist.</p>
                  <a href="#">Shop Now</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="service-section">
        <div class="service-grid">
          <div class="service-item" *ngFor="let service of services">
            <div class="service-icon-wrap">
              <div class="service-icon">{{ service.icon }}</div>
            </div>
            <h4>{{ service.title }}</h4>
            <p>{{ service.desc }}</p>
          </div>
        </div>
      </section>
    </section>
  `,
  styles: [`
    .homepage {
      max-width: 1220px;
      margin: 0 auto;
      padding: 24px 20px 70px;
    }

    .hero-section,
    .category-section,
    .best-selling-section,
    .promo-banner-section,
    .explore-section,
    .new-arrival-section,
    .service-section {
      margin-bottom: 70px;
    }

    .section-kicker {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 14px;
    }

    .kicker-bar {
      width: 18px;
      height: 36px;
      border-radius: 4px;
      background: #2f95f5;
    }

    .section-tag {
      color: #2f95f5;
      font-size: 14px;
      font-weight: 600;
    }

    .section-header-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 28px;
    }

    .category-section h2,
    .best-selling-section h2,
    .explore-section h2,
    .new-arrival-section h2 {
      font-size: 42px;
      margin: 0;
      color: #111;
      font-weight: 700;
    }

    .round-arrows {
      display: flex;
      gap: 10px;
    }

    .round-arrows button {
      width: 38px;
      height: 38px;
      border-radius: 50%;
      border: none;
      background: #fff;
      cursor: pointer;
      font-size: 16px;
    }

    .view-all-btn {
      background: #2f95f5;
      color: #fff;
      border: none;
      padding: 14px 28px;
      border-radius: 6px;
      cursor: pointer;
      font-size: 15px;
      font-weight: 500;
    }

    .center-btn {
      text-align: center;
      margin: -10px 0 70px;
    }

    /* HERO */
    .hero-section {
      display: grid;
      grid-template-columns: 250px 1fr;
      gap: 28px;
    }

    .hero-left {
      background: #fff;
      padding: 24px;
      border-radius: 6px;
      transition: all 0.3s ease;
    }

    .hero-left:hover {
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
    }

    .category-menu {
      list-style: none;
      padding: 0;
      margin: 0;
    }

    .category-menu li {
      padding: 14px 16px;
      border-bottom: 1px solid #ececec;
      font-size: 15px;
      color: #222;
      cursor: pointer;
      border-radius: 6px;
      border-left: 3px solid transparent;
      transition: all 0.25s ease;
    }

    .category-menu li:hover {
      background: #f3f8ff;
      color: #2f95f5;
      border-left: 3px solid #2f95f5;
      padding-left: 24px;
    }

    .category-menu li:last-child {
      border-bottom: none;
    }

    .hero-right {
      background: linear-gradient(90deg, #060606 0%, #0a0a0a 55%, #111 100%);
      min-height: 360px;
      border-radius: 6px;
      position: relative;
      overflow: hidden;
    }

    .slide {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      opacity: 0;
      visibility: hidden;
      transition: opacity 0.6s ease-in-out, visibility 0.6s;
      display: flex;
      justify-content: space-between;
      padding: 34px 40px;
      box-sizing: border-box;
      gap: 20px;
    }

    .slide.active {
      opacity: 1;
      visibility: visible;
      z-index: 1;
    }

    .hero-banner-content {
      display: flex;
      flex-direction: column;
      justify-content: center;
      color: #fff;
      z-index: 2;
    }

    .hero-brand-row {
      display: flex;
      align-items: center;
      gap: 12px;
      font-size: 16px;
      margin-bottom: 18px;
    }

    .hero-apple {
      font-size: 28px;
    }

    .hero-banner-content h1 {
      color: #fff;
      font-size: 64px;
      line-height: 1.1;
      margin: 0 0 22px;
      font-weight: 700;
      white-space: pre-line;
    }

    .hero-banner-content a {
      color: #fff;
      text-decoration: none;
      font-size: 18px;
      font-weight: 600;
      margin-bottom: 34px;
    }

    .hero-dots {
      position: absolute;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      gap: 12px;
    }

    .hero-dots span {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.5);
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .hero-dots span.active {
      background: #fff;
      transform: scale(1.2);
    }

    .hero-phone-visual {
      display: flex;
      align-items: center;
      gap: 20px;
      z-index: 2;
    }

    .phone-large,
    .phone-small {
      width: 120px;
      height: 200px;
      background: #000;
      border-radius: 20px;
      position: relative;
    }

    .phone-large::before,
    .phone-small::before {
      content: '';
      position: absolute;
      top: 10px;
      left: 50%;
      transform: translateX(-50%);
      width: 80px;
      height: 120px;
      background: linear-gradient(45deg, #ff6b6b, #4ecdc4);
      border-radius: 10px;
    }

    .phone-small {
      width: 80px;
      height: 140px;
    }

    .phone-small::before {
      width: 50px;
      height: 80px;
    }

    /* CATEGORIES */
    .category-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      gap: 20px;
    }

    .category-box {
      background: #fff;
      padding: 24px 20px;
      border-radius: 6px;
      text-align: center;
      cursor: pointer;
      transition: all 0.3s ease;
      border: 1px solid #f5f5f5;
    }

    .category-box:hover {
      background: #2f95f5;
      color: #fff;
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(47, 149, 245, 0.3);
    }

    .category-icon {
      font-size: 48px;
      margin-bottom: 12px;
    }

    .category-name {
      font-size: 16px;
      font-weight: 500;
    }

    /* PRODUCTS */
    .product-grid {
      display: grid;
      gap: 20px;
    }

    .four-cols {
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    }

    .product-card {
      background: #fff;
      border-radius: 6px;
      overflow: hidden;
      cursor: pointer;
      transition: all 0.3s ease;
      border: 1px solid #f5f5f5;
    }

    .product-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
    }

    .product-image-box {
      position: relative;
      height: 200px;
      background: #f9f9f9;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }

    .product-actions {
      position: absolute;
      top: 12px;
      right: 12px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .product-actions span {
      width: 32px;
      height: 32px;
      background: #fff;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .product-actions span:hover {
      background: #2f95f5;
      color: #fff;
    }

    .product-badge {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .product-badge img {
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
    }

    .product-card h4 {
      font-size: 16px;
      font-weight: 500;
      color: #111;
      margin: 12px 16px 8px;
    }

    .price-row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin: 0 16px 8px;
    }

    .new-price {
      font-size: 18px;
      font-weight: 600;
      color: #2f95f5;
    }

    .old-price {
      font-size: 14px;
      color: #999;
      text-decoration: line-through;
    }

    .rating-row {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 0 16px 16px;
      font-size: 14px;
      color: #ffa500;
    }

    .rating-row span {
      color: #666;
    }

    /* PROMO BANNER */
    .promo-banner-section {
      background: #000;
      color: #fff;
      border-radius: 6px;
      padding: 40px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 40px;
    }

    .promo-content {
      flex: 1;
    }

    .promo-small {
      color: #00ff88;
      font-size: 16px;
      font-weight: 500;
      margin-bottom: 16px;
    }

    .promo-banner-section h2 {
      font-size: 48px;
      font-weight: 700;
      margin: 0 0 24px;
      color: #fff;
    }

    .countdown-row {
      display: flex;
      gap: 16px;
      margin-bottom: 32px;
    }

    .countdown-circle {
      width: 60px;
      height: 60px;
      background: #fff;
      color: #000;
      border-radius: 50%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      font-size: 16px;
      font-weight: 600;
    }

    .countdown-circle span {
      font-size: 10px;
      font-weight: 400;
      color: #666;
    }

    .buy-now-btn {
      background: #00ff88;
      color: #000;
      border: none;
      padding: 16px 32px;
      border-radius: 6px;
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .buy-now-btn:hover {
      background: #00dd77;
      transform: translateY(-2px);
    }

    .promo-speaker-wrap {
      position: relative;
      flex-shrink: 0;
    }

    .promo-speaker-shadow {
      position: absolute;
      bottom: -20px;
      left: 50%;
      transform: translateX(-50%);
      width: 200px;
      height: 40px;
      background: rgba(0, 0, 0, 0.3);
      border-radius: 50%;
      filter: blur(10px);
    }

    .promo-speaker {
      width: 200px;
      height: 200px;
      background: linear-gradient(135deg, #ff6b6b, #4ecdc4);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      z-index: 1;
    }

    .speaker-logo {
      font-size: 48px;
      font-weight: bold;
      color: #fff;
    }

    /* NEW ARRIVAL */
    .new-arrival-section h2 {
      font-size: 42px;
      margin: 0 0 60px;
      color: #111;
      font-weight: 700;
      text-align: center;
    }

    .arrival-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 30px;
    }

    .arrival-left {
      background: #000;
      color: #fff;
      border-radius: 6px;
      padding: 40px;
      position: relative;
      overflow: hidden;
      min-height: 500px;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }

    .arrival-content {
      position: relative;
      z-index: 2;
    }

    .arrival-content h3 {
      font-size: 48px;
      font-weight: 700;
      margin: 0 0 16px;
      color: #fff;
    }

    .arrival-content p {
      font-size: 16px;
      color: #ccc;
      margin: 0 0 24px;
      line-height: 1.5;
    }

    .arrival-content a {
      color: #fff;
      text-decoration: none;
      font-size: 16px;
      font-weight: 500;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      transition: all 0.3s ease;
    }

    .arrival-content a:hover {
      color: #2f95f5;
    }

    .arrival-ps-shape {
      position: absolute;
      bottom: 0;
      right: 0;
      width: 300px;
      height: 300px;
      background: linear-gradient(135deg, #2f95f5, #00ff88);
      border-radius: 50% 0 0 0;
      opacity: 0.1;
      z-index: 1;
    }

    .arrival-right {
      display: grid;
      grid-template-rows: 1fr 1fr;
      gap: 30px;
    }

    .arrival-top {
      background: linear-gradient(135deg, #2f95f5, #00ff88);
      color: #fff;
      border-radius: 6px;
      padding: 32px;
      position: relative;
      overflow: hidden;
    }

    .arrival-bottom-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 30px;
    }

    .arrival-small {
      background: #f5f5f5;
      border-radius: 6px;
      padding: 24px;
      position: relative;
      overflow: hidden;
      min-height: 200px;
      display: flex;
      align-items: end;
    }

    .arrival-small.speakers {
      background: linear-gradient(135deg, #ff6b6b, #4ecdc4);
    }

    .arrival-small.watch {
      background: linear-gradient(135deg, #667eea, #764ba2);
    }

    .arrival-small .arrival-content h3 {
      font-size: 24px;
      margin: 0 0 8px;
    }

    .arrival-small .arrival-content p {
      font-size: 14px;
      margin: 0 0 16px;
    }

    /* SERVICES */
    .service-section {
      background: #f5f5f5;
      border-radius: 6px;
      padding: 40px 20px;
      margin-top: 70px;
    }

    .service-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      max-width: 1000px;
      margin: 0 auto;
    }

    .service-item {
      background: #fff;
      padding: 24px;
      border-radius: 6px;
      text-align: center;
      transition: all 0.3s ease;
    }

    .service-item:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
    }

    .service-icon-wrap {
      width: 60px;
      height: 60px;
      background: #2f95f5;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 16px;
    }

    .service-icon {
      font-size: 24px;
      color: #fff;
    }

    .service-item h4 {
      font-size: 20px;
      font-weight: 600;
      color: #111;
      margin: 0 0 8px;
    }

    .service-item p {
      color: #666;
      line-height: 1.5;
      margin: 0;
    }

    /* RESPONSIVE */
    @media (max-width: 768px) {
      .homepage {
        padding: 16px 10px 40px;
      }

      .hero-section {
        grid-template-columns: 1fr;
        gap: 20px;
      }

      .hero-left {
        order: 2;
      }

      .hero-right {
        order: 1;
        min-height: 300px;
      }

      .hero-banner-content h1 {
        font-size: 48px;
      }

      .section-header-row {
        flex-direction: column;
        gap: 16px;
        text-align: center;
      }

      .category-section h2,
      .best-selling-section h2,
      .explore-section h2,
      .new-arrival-section h2 {
        font-size: 32px;
      }

      .product-grid.four-cols {
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      }

      .promo-banner-section {
        flex-direction: column;
        text-align: center;
        gap: 30px;
      }

      .promo-banner-section h2 {
        font-size: 36px;
      }

      .arrival-grid {
        grid-template-columns: 1fr;
      }

      .arrival-left {
        min-height: 300px;
      }

      .arrival-content h3 {
        font-size: 36px;
      }

      .arrival-bottom-row {
        grid-template-columns: 1fr;
        gap: 20px;
      }
    }
  `]
})
export class HomeComponent {
  currentSlideIndex = 0;
  resolvedImages = signal<Record<number, string>>({});

  format(amount: number) {
    return formatVND(amount);
  }

  constructor(private storage: StorageService, private imageStore: ImageStorageService) {
    // Auto slide banner
    setInterval(() => {
      this.currentSlideIndex = (this.currentSlideIndex + 1) % this.banners.length;
    }, 5000);
    // build banners from notifications when possible
    const notifs = this.storage.notifications() || [];
    const promoNotifs = notifs.filter((n: any) => n.isPromo || /iphone|discount|off/i.test(n.title || n.body || ''));
    if (promoNotifs.length) {
      this.banners = promoNotifs.map((n: any) => ({ tag: n.tag || 'Promo', title: n.title, btnText: n.btnText || 'Xem', notifId: n.id }));
    } else {
      this.banners = [
        { tag: 'iPhone', title: 'Up to 10%\noff on all iPhones', btnText: 'Shop Now' },
        { tag: 'Gaming', title: 'Up to 50%\noff on Gaming\nAccessories', btnText: 'Shop Now' }
      ];
    }

    // select a promo product for the promo-banner: prefer product with future saleEndsAt or promoImage
    const sale = this.storage.products().find(p => p.saleEndsAt && new Date(p.saleEndsAt).getTime() > Date.now());
    if (sale) this.promoProduct = sale;
    // start countdown updater
    setInterval(() => this.updateCountdown(), 1000);
    // periodically attempt to resolve idb:// tokens to data URLs
    setInterval(() => this.resolveAllTokens(), 2000);
    // attempt an immediate resolution pass on load
    this.resolveAllTokens();
  }

  promoProduct: any = null;

  // countdown state
  countdown = { days: '00', hours: '00', minutes: '00', seconds: '00' };

  private updateCountdown() {
    if (!this.promoProduct || !this.promoProduct.saleEndsAt) return;
    const t = new Date(this.promoProduct.saleEndsAt).getTime() - Date.now();
    if (t <= 0) { this.countdown = { days: '00', hours: '00', minutes: '00', seconds: '00' }; return; }
    const days = Math.floor(t / (1000 * 60 * 60 * 24));
    const hours = Math.floor((t / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((t / (1000 * 60)) % 60);
    const seconds = Math.floor((t / 1000) % 60);
    this.countdown = {
      days: String(days).padStart(2, '0'),
      hours: String(hours).padStart(2, '0'),
      minutes: String(minutes).padStart(2, '0'),
      seconds: String(seconds).padStart(2, '0')
    };
  }

  // Transform ProductSQL to display format
  private transformProduct(product: ProductSQL) {
    const category = this.storage.categories().find(c => c.id === product.categoryId);
    // compute active sale price
    const now = Date.now();
    let activeSalePrice: number | undefined = undefined;
    if (product.saleEndsAt && new Date(product.saleEndsAt).getTime() > now) {
      if (product.salePrice && product.salePrice > 0) activeSalePrice = product.salePrice;
      else if (product.discountType && product.discountValue) {
        if (product.discountType === 'percent') activeSalePrice = Math.max(0, Math.round(product.price * (1 - (product.discountValue || 0) / 100)));
        else activeSalePrice = Math.max(0, Math.round(product.price - (product.discountValue || 0)));
      }
    }

    return {
      id: product.id,
      name: product.name,
      price: product.price,
      oldPrice: activeSalePrice && activeSalePrice < product.price ? product.price : undefined,
      priceEffective: activeSalePrice || product.salePrice || product.price,
      rating: `(${Math.floor(Math.random() * 100) + 20})`,
      image: product.imageUrl || `https://via.placeholder.com/200x150/000000/FFFFFF?text=${encodeURIComponent(product.name)}`,
      description: product.description || '',
      category: category?.name || 'Unknown',
      brand: product.brand || 'Unknown',
      stock: product.stock,
      specs: product.specs || { cpu: '', ram: '', gpu: '', screen: '' }
    };
  }

  // Computed signals for real data
  allProducts = computed(() => this.storage.products().map(p => this.transformProduct(p)));

  bestSellingProducts = computed(() => {
    const best = this.storage.getBestSellingProducts(4);
    const mapped = best.map(p => this.transformProduct(p));
    const cache = this.resolvedImages();
    for (const mp of mapped) {
      const img = mp.image;
      if (typeof img === 'string' && img.startsWith('idb://')) {
        const id = Number(String(img).replace('idb://',''));
        if (!cache[id]) {
          this.imageStore.get(id).then(d => { if (d) this.resolvedImages.update(m => ({ ...m, [id]: d })); }).catch(() => {});
        }
      }
    }
    return mapped.map(p => ({ ...p, image: (typeof p.image === 'string' && p.image.startsWith('idb://')) ? (this.resolvedImages()[Number(String(p.image).replace('idb://',''))] || p.image) : p.image }));
  });

  exploreProducts = computed(() => {
    const products = this.allProducts();
    // Get next 8 products for explore section
    const mapped = products.slice(4, 12);
    const cache = this.resolvedImages();
    for (const mp of mapped) {
      const img = mp.image;
      if (typeof img === 'string' && img.startsWith('idb://')) {
        const id = Number(String(img).replace('idb://',''));
        if (!cache[id]) {
          this.imageStore.get(id).then(d => { if (d) this.resolvedImages.update(m => ({ ...m, [id]: d })); }).catch(() => {});
        }
      }
    }
    return mapped.map(p => ({ ...p, image: (typeof p.image === 'string' && p.image.startsWith('idb://')) ? (this.resolvedImages()[Number(String(p.image).replace('idb://',''))] || p.image) : p.image }));
  });

  private resolveAllTokens() {
    const raw = this.storage.products();
    for (const p of raw) {
      const candidates: string[] = [];
      if (p.imageUrl && typeof p.imageUrl === 'string' && p.imageUrl.startsWith('idb://')) candidates.push(p.imageUrl as string);
      if (Array.isArray(p.images)) candidates.push(...p.images.filter((i: any) => typeof i === 'string' && i.startsWith('idb://')));
      for (const token of candidates) {
        const id = Number(String(token).replace('idb://',''));
        if (id && !this.resolvedImages()[id]) {
          this.imageStore.get(id).then(d => { if (d) this.resolvedImages.update(m => ({ ...m, [id]: d })); }).catch(() => {});
        }
      }
    }
  }

  getDisplaySrc(img?: string | null) {
    if (!img) return null;
    if (typeof img === 'string' && img.startsWith('idb://')) {
      const id = Number(String(img).replace('idb://',''));
      return this.resolvedImages()[id] || img;
    }
    return img;
  }

  browseCategories = computed(() => {
    const managed = this.storage.categories().map(cat => ({ icon: this.getCategoryIcon(cat.name), name: cat.name }));
    const curated = this.heroCategories.map(name => managed.find(m => m.name === name) || { icon: this.getCategoryIcon(name), name });
    const merged = [...curated, ...managed.filter(m => !curated.find(c => c.name === m.name))];
    return merged;
  });

  heroCategories = [
    'Woman\'s Fashion',
    'Men\'s Fashion',
    'Electronics',
    'Home & Lifestyle',
    'Medicine',
    'Sports & Outdoor',
    'Baby\'s & Toys',
    'Groceries & Pets',
    'Health & Beauty'
  ];

  banners: any[] = [];

  services = [
    {
      icon: '🚚',
      title: 'FREE AND FAST DELIVERY',
      desc: 'Free delivery for all orders over $140'
    },
    {
      icon: '🎧',
      title: '24/7 CUSTOMER SERVICE',
      desc: 'Friendly 24/7 customer support'
    },
    {
      icon: '✅',
      title: 'MONEY BACK GUARANTEE',
      desc: 'We return money within 30 days'
    }
  ];

  private getCategoryIcon(categoryName: string): string {
    const iconMap: { [key: string]: string } = {
      'Laptop': '💻',
      'Smartphone': '📱',
      'Accessories': '🎧',
      'Electronics': '🔌',
      'Gaming': '🎮'
    };
    return iconMap[categoryName] || '📦';
  }

  goToSlide(index: number) {
    this.currentSlideIndex = index;
  }
}
