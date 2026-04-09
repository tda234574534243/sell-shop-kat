import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="about-page">
      <div class="breadcrumb">
        <span>Home</span> / <span class="active">About</span>
      </div>

      <div class="story-section">
        <div class="story-text">
          <h1>KAT's Shop</h1>
          <p>
            <strong>KAT's Shop – Nâng tầm trải nghiệm số của bạn.</strong>
            Chuyên cung cấp thiết bị điện tử chính hãng với chính sách bảo hành uy tín
            và dịch vụ khách hàng chuyên nghiệp. Chúng tôi cam kết mang lại những giá
            trị thực thông qua những sản phẩm công nghệ chất lượng cao, giúp cuộc sống
            và công việc của bạn trở nên đơn giản, hiệu quả hơn.
          </p>
        </div>

        <div class="story-image">
          <div class="image-box">
            <div class="placeholder-img">KAT ELECTRONICS</div>
          </div>
        </div>
      </div>

      <div class="stats-grid">
        <div class="stat-card" *ngFor="let item of stats">
          <div class="icon-wrap">{{ item.icon }}</div>
          <h3>{{ item.value }}</h3>
          <p>{{ item.label }}</p>
        </div>
      </div>

      <div class="services-grid">
        <div class="service-item" *ngFor="let s of services">
          <div class="service-icon-wrap">
            <div class="service-icon">{{ s.icon }}</div>
          </div>
          <h4>{{ s.title }}</h4>
          <p>{{ s.desc }}</p>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .about-page {
      max-width: 1220px;
      margin: 0 auto;
      padding: 40px 20px;
    }

    .breadcrumb {
      margin-bottom: 40px;
      font-size: 14px;
      color: #666;
    }

    .breadcrumb .active {
      color: #2f95f5;
      font-weight: 500;
    }

    .story-section {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 60px;
      margin-bottom: 80px;
      align-items: center;
    }

    .story-text h1 {
      font-size: 48px;
      font-weight: 700;
      color: #111;
      margin: 0 0 24px;
    }

    .story-text p {
      font-size: 16px;
      line-height: 1.6;
      color: #666;
      margin: 0;
    }

    .story-text strong {
      color: #111;
    }

    .story-image {
      display: flex;
      justify-content: center;
    }

    .image-box {
      width: 400px;
      height: 300px;
      background: linear-gradient(135deg, #2f95f5, #00ff88);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      overflow: hidden;
    }

    .placeholder-img {
      font-size: 24px;
      font-weight: bold;
      color: #fff;
      text-align: center;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 30px;
      margin-bottom: 80px;
    }

    .stat-card {
      background: #fff;
      padding: 40px 30px;
      border-radius: 8px;
      text-align: center;
      border: 1px solid #f5f5f5;
      transition: all 0.3s ease;
    }

    .stat-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
    }

    .icon-wrap {
      width: 60px;
      height: 60px;
      background: #2f95f5;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 20px;
      font-size: 24px;
    }

    .stat-card h3 {
      font-size: 32px;
      font-weight: 700;
      color: #111;
      margin: 0 0 8px;
    }

    .stat-card p {
      font-size: 14px;
      color: #666;
      margin: 0;
    }

    .services-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 30px;
    }

    .service-item {
      background: #fff;
      padding: 40px 30px;
      border-radius: 8px;
      text-align: center;
      border: 1px solid #f5f5f5;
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
      margin: 0 auto 20px;
    }

    .service-icon {
      font-size: 24px;
      color: #fff;
    }

    .service-item h4 {
      font-size: 20px;
      font-weight: 600;
      color: #111;
      margin: 0 0 12px;
    }

    .service-item p {
      font-size: 14px;
      color: #666;
      line-height: 1.5;
      margin: 0;
    }

    @media (max-width: 768px) {
      .story-section {
        grid-template-columns: 1fr;
        gap: 40px;
        text-align: center;
      }

      .story-text h1 {
        font-size: 36px;
      }

      .image-box {
        width: 300px;
        height: 200px;
      }
    }
  `]
})
export class AboutComponent {
  stats = [
    { icon: '🏪', value: '10.5k', label: 'Products Available', active: false },
    { icon: '💰', value: '33k', label: 'Monthly sales', active: true },
    { icon: '🛍️', value: '45.5k', label: 'Happy Customers', active: false },
    { icon: '💳', value: '25k', label: 'Annual revenue', active: false }
  ];

  services = [
    {
      icon: '🚚',
      title: 'FAST & SECURE DELIVERY',
      desc: 'Free shipping for all orders over $100'
    },
    {
      icon: '🎧',
      title: '24/7 TECH SUPPORT',
      desc: 'Expert help for setup & troubleshooting'
    },
    {
      icon: '🛡️',
      title: 'OFFICIAL WARRANTY',
      desc: '100% authentic & 12-month warranty'
    }
  ];
}