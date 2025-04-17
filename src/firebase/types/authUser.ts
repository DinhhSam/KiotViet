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
