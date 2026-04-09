import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="contact-page">
      <div class="breadcrumb">
        <span>Home</span> / <strong>Contact</strong>
      </div>

      <div class="contact-container">
        <div class="contact-info-card">
          <div class="info-block">
            <div class="icon-title">
              <span class="icon phone-icon">📞</span>
              <h3>Call To Us</h3>
            </div>
            <p>We are available 24/7, 7 days a week.</p>
            <p>Phone: 028 3835 2020</p>
          </div>

          <hr class="divider">

          <div class="info-block">
            <div class="icon-title">
              <span class="icon mail-icon">✉️</span>
              <h3>Write To US</h3>
            </div>
            <p>Fill out our form and we will contact you within 24 hours.</p>
            <p>Emails: customer@exclusive.com</p>
            <p>Emails: support@exclusive.com</p>
          </div>
        </div>

        <div class="contact-form-card">
          <div class="form-row">
            <input type="text" placeholder="Your Name *" class="input-field" [(ngModel)]="userName">
            <input type="email" placeholder="Your Email *" class="input-field" [(ngModel)]="userEmail">
            <input type="tel" placeholder="Your Phone *" class="input-field" [(ngModel)]="userPhone">
          </div>

          <textarea placeholder="Your Message" class="textarea-field"></textarea>

          <div class="submit-row">
            <button class="send-btn" (click)="sendMessage()">Send Message</button>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .contact-page {
      max-width: 1220px;
      margin: 0 auto;
      padding: 40px 20px;
    }

    .breadcrumb {
      margin-bottom: 40px;
      font-size: 14px;
      color: #666;
    }

    .breadcrumb strong {
      color: #2f95f5;
      font-weight: 500;
    }

    .contact-container {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 30px;
    }

    .contact-info-card,
    .contact-form-card {
      background: #fff;
      padding: 40px;
      border-radius: 8px;
      border: 1px solid #f5f5f5;
    }

    .info-block {
      margin-bottom: 32px;
    }

    .info-block:last-child {
      margin-bottom: 0;
    }

    .icon-title {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 16px;
    }

    .icon {
      width: 40px;
      height: 40px;
      background: #2f95f5;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
    }

    .icon-title h3 {
      font-size: 20px;
      font-weight: 600;
      color: #111;
      margin: 0;
    }

    .info-block p {
      font-size: 14px;
      color: #666;
      line-height: 1.5;
      margin: 8px 0;
    }

    .divider {
      border: none;
      border-top: 1px solid #e5e5e5;
      margin: 32px 0;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 16px;
      margin-bottom: 32px;
    }

    .input-field,
    .textarea-field {
      padding: 16px;
      border: 1px solid #e5e5e5;
      border-radius: 4px;
      font-size: 14px;
      transition: all 0.3s ease;
    }

    .input-field:focus,
    .textarea-field:focus {
      outline: none;
      border-color: #2f95f5;
      box-shadow: 0 0 0 2px rgba(47, 149, 245, 0.1);
    }

    .textarea-field {
      width: 100%;
      min-height: 120px;
      resize: vertical;
      margin-bottom: 32px;
    }

    .submit-row {
      display: flex;
      justify-content: flex-end;
    }

    .send-btn {
      background: #2f95f5;
      color: #fff;
      border: none;
      padding: 16px 32px;
      border-radius: 4px;
      font-size: 16px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .send-btn:hover {
      background: #2563eb;
      transform: translateY(-2px);
    }

    @media (max-width: 768px) {
      .contact-container {
        grid-template-columns: 1fr;
      }

      .form-row {
        grid-template-columns: 1fr;
      }

      .contact-info-card,
      .contact-form-card {
        padding: 24px;
      }
    }
  `]
})
export class ContactComponent {
  userName: string = '';
  userEmail: string = '';
  userPhone: string = '';

  sendMessage() {
    if (!this.userName || !this.userEmail || !this.userPhone) {
      alert('Vui lòng điền đầy đủ thông tin vào các trường bắt buộc (*) trước khi gửi.');
      return;
    }

    alert('🎉 Cảm ơn ' + this.userName + '! Tin nhắn của bạn đã được gửi thành công.');

    this.userName = '';
    this.userEmail = '';
    this.userPhone = '';
  }
}