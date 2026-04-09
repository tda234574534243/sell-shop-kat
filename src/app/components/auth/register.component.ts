import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="register-page">
      <div class="breadcrumb">
        <span>Home</span> / <span class="active">Sign Up</span>
      </div>

      <div class="register-container">
        <div class="register-form">
          <h2>Create an account</h2>
          <p>Enter your details below</p>

          <form (submit)="onSubmit($event)" class="form-content">
            <input [(ngModel)]="name" name="name" type="text" placeholder="Name" class="form-input" />
            <input [(ngModel)]="email" name="email" type="email" placeholder="Email or Phone Number" class="form-input" />
            <input [(ngModel)]="password" name="password" type="password" placeholder="Password" class="form-input" />

            <div *ngIf="error" class="error-message">{{ error }}</div>

            <button type="submit" class="register-btn">Create Account</button>
          </form>

          <div class="login-prompt">
            <p>Already have an account? <a routerLink="/login" class="login-link">Log in</a></p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .register-page {
      max-width: 1220px;
      margin: 0 auto;
      padding: 80px 20px;
      min-height: 60vh;
      display: flex;
      flex-direction: column;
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

    .register-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      max-width: 400px;
      margin: 0 auto;
      width: 100%;
    }

    .register-form {
      background: #fff;
      padding: 40px;
      border-radius: 6px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
      width: 100%;
    }

    .register-form h2 {
      font-size: 36px;
      font-weight: 500;
      color: #111;
      margin: 0 0 16px;
      text-align: center;
    }

    .register-form p {
      font-size: 16px;
      color: #666;
      margin: 0 0 40px;
      text-align: center;
    }

    .form-content {
      display: flex;
      flex-direction: column;
      gap: 32px;
    }

    .form-input {
      width: 100%;
      padding: 16px;
      border: 1px solid #ddd;
      border-radius: 6px;
      font-size: 16px;
      outline: none;
      transition: border-color 0.3s ease;
    }

    .form-input:focus {
      border-color: #2f95f5;
    }

    .error-message {
      color: #ff4444;
      font-size: 14px;
      text-align: center;
      margin-top: -16px;
    }

    .register-btn {
      background: #2f95f5;
      color: #fff;
      border: none;
      padding: 16px;
      border-radius: 6px;
      font-size: 16px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.3s ease;
      width: 100%;
    }

    .register-btn:hover {
      background: #2563eb;
      transform: translateY(-2px);
    }

    .login-prompt {
      text-align: center;
      margin-top: 32px;
      padding-top: 32px;
      border-top: 1px solid #eee;
    }

    .login-prompt p {
      font-size: 16px;
      color: #666;
      margin: 0;
    }

    .login-link {
      color: #2f95f5;
      text-decoration: none;
      font-weight: 500;
      transition: color 0.3s ease;
    }

    .login-link:hover {
      color: #2563eb;
    }

    @media (max-width: 768px) {
      .register-form {
        padding: 32px 24px;
      }

      .register-form h2 {
        font-size: 28px;
      }
    }
  `]
})
export class RegisterComponent {
  name = '';
  email = '';
  password = '';
  error = '';
  constructor(private auth: AuthService) {}

  async onSubmit(e: Event) {
    e.preventDefault();
    this.error = '';
    const ok = await this.auth.register({ name: this.name, email: this.email, password: this.password });
    if (!ok) { this.error = 'Đăng ký thất bại, email có thể đã được sử dụng.'; return; }
  }
}
