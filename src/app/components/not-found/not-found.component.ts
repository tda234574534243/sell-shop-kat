import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="not-found-page">
      <div class="breadcrumb">
        <span>Home</span> / <span class="active">404 Error</span>
      </div>

      <div class="not-found-content">
        <h1>404 Not Found</h1>
        <p>Your visited page not found. You may go home page.</p>

        <button class="back-home-btn" routerLink="/">Back to home page</button>
      </div>
    </section>
  `,
  styles: [`
    .not-found-page {
      max-width: 1220px;
      margin: 0 auto;
      padding: 80px 20px;
      text-align: center;
      min-height: 60vh;
      display: flex;
      flex-direction: column;
      justify-content: center;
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

    .not-found-content h1 {
      font-size: 64px;
      font-weight: 700;
      color: #111;
      margin: 0 0 16px;
    }

    .not-found-content p {
      font-size: 18px;
      color: #666;
      margin: 0 0 40px;
      max-width: 400px;
      margin-left: auto;
      margin-right: auto;
    }

    .back-home-btn {
      background: #2f95f5;
      color: #fff;
      border: none;
      padding: 16px 32px;
      border-radius: 6px;
      font-size: 16px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .back-home-btn:hover {
      background: #2563eb;
      transform: translateY(-2px);
    }

    @media (max-width: 768px) {
      .not-found-content h1 {
        font-size: 48px;
      }

      .not-found-content p {
        font-size: 16px;
      }
    }
  `]
})
export class NotFoundComponent {}