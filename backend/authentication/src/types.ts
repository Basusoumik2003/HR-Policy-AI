export type UserRole = 'employee' | 'hr_admin' | 'super_admin';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  status: 'active' | 'inactive';
  emailVerified: boolean;
  createdAt: string;
}

export interface AuthTokens { accessToken: string; refreshToken: string; expiresIn: number; }
