export interface User {
  fullName: string;
  username: string;
  phone: string;
  email: string;
  address: string;
  ward: string;
  city: string;
  district: string;
  role: string;
  branch: string;
  note: string;
  id: string;
}
export interface AuthState {
  token?: string;
  isLogin: boolean;
  user: User | null;
}
