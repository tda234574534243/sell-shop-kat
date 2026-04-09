import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="login-page">
      <div class="breadcrumb">
        <span>Home</span> / <span class="active">Login</span>
      </div>

      <div class="login-container">
        <div class="login-form">
          <h2>Log in to Exclusive</h2>
          <p>Enter your details below</p>

          <form (submit)="onSubmit($event)" class="form-content">
            <input [(ngModel)]="email" name="email" type="email" placeholder="Email or Phone Number" class="form-input" />
            <input [(ngModel)]="password" name="password" type="password" placeholder="Password" class="form-input" />

            <div *ngIf="error" class="error-message">{{ error }}</div>

            <button type="submit" class="login-btn">Log In</button>

            <a href="#" class="forgot-password">Forget Password?</a>
          </form>
        </div>

        <div class="signup-prompt">
          <p>Don't have an account? <a routerLink="/register" class="signup-link">Sign up</a></p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-page {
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

    .login-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      max-width: 400px;
      margin: 0 auto;
      width: 100%;
    }

    .login-form {
      background: #fff;
      padding: 40px;
      border-radius: 6px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
      width: 100%;
      margin-bottom: 20px;
    }

    .login-form h2 {
      font-size: 36px;
      font-weight: 500;
      color: #111;
      margin: 0 0 16px;
      text-align: center;
    }

    .login-form p {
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

    .login-btn {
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

    .login-btn:hover {
      background: #2563eb;
      transform: translateY(-2px);
    }

    .forgot-password {
      color: #2f95f5;
      text-decoration: none;
      font-size: 16px;
      text-align: center;
      display: block;
      margin-top: 16px;
      transition: color 0.3s ease;
    }

    .forgot-password:hover {
      color: #2563eb;
    }

    .signup-prompt {
      text-align: center;
    }

    .signup-prompt p {
      font-size: 16px;
      color: #666;
      margin: 0;
    }

    .signup-link {
      color: #2f95f5;
      text-decoration: none;
      font-weight: 500;
      transition: color 0.3s ease;
    }

    .signup-link:hover {
      color: #2563eb;
    }

    @media (max-width: 768px) {
      .login-form {
        padding: 32px 24px;
      }

      .login-form h2 {
        font-size: 28px;
      }
    }
  `]
})
export class LoginComponent {
  email = '';
  password = '';
  error = '';
  constructor(private auth: AuthService) {}

  async onSubmit(e: Event) {
    e.preventDefault();
    this.error = '';
    const ok = await this.auth.login(this.email, this.password);
    if (!ok) { this.error = 'Email hoặc mật khẩu không đúng.'; return; }
  }
}
