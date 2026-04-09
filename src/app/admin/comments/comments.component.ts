import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

type Comment = { id: string; user: string; content: string; approved?: boolean };

const MOCK_COMMENTS: Comment[] = [
  { id: 'c1', user: 'Nguyen Van A', content: 'Sản phẩm rất tốt!' },
  { id: 'c2', user: 'Le Thi C', content: 'Giao hàng chậm.' },
];

@Component({
  selector: 'app-admin-comments',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div>
      <h3 class="text-lg font-semibold mb-4">Bình luận</h3>
      <div class="space-y-3">
        <div *ngFor="let c of comments()" class="p-3 bg-slate-700 rounded">
          <div class="font-medium">{{ c.user }}</div>
          <div class="text-sm text-slate-300">{{ c.content }}</div>
          <div class="mt-2">
            <button class="btn mr-2" (click)="toggle(c.id)">{{ c.approved ? 'Duyệt' : 'Chặn' }}</button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class AdminCommentsComponent {
  comments = signal<Comment[]>(MOCK_COMMENTS.slice());

  toggle(id: string) {
    this.comments.set(this.comments().map(c => c.id === id ? { ...c, approved: !c.approved } : c));
  }
}
