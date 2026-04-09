export interface Notification {
  id: number;
  title: string;
  body: string;
  color?: string; // css color
  imageUrl?: string; // optional image as data URL or url
  expiresAt?: string; // ISO date
  createdAt?: string;
}
