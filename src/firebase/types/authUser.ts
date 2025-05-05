import { User } from './user';

export interface AuthUser {
  id: string;
  name: string | null;
  email: string | null;
  avatar: string | null;
  provider: string;
}

export interface AuthToken {
  accessToken: string;
}

export interface UpdateUserData extends Partial<User> {
  currentPassword?: string;
  newPassword?: string;
}
