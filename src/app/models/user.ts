export interface User {
  id: number;
  email: string;
  passwordHash: string; // store hashed password (for demo plain or btoa)
  role: 'ADMIN' | 'USER';
  name?: string;
  avatar?: string; // dataURL or image URL
  createdAt?: string; // ISO date
  blocked?: boolean;
  deleteRequested?: boolean;
}
