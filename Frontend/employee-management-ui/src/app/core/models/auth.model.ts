export interface LoginRequest {
  usernameOrEmail: string;
  password: string;
  rememberMe: boolean;
}

export interface UserInfo {
  id: number;
  username: string;
  email: string;
  isActive: boolean;
}

export interface LoginResponse {
  token: string;
  expiresAt: string;
  user: UserInfo;
}
