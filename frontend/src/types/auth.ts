
export type UserRole = "STUDENT" | "ADMIN";

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  collegeName?: string;
  educationLevel?: string;
  currentYearOfStudy?: string;
  createdAt?: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  collegeName: string;
  educationLevel: string;
  currentYearOfStudy: string;
}

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe: boolean;
}

// Matches the Spring Boot AuthResponse.java
export interface AuthResponse {
  accessToken: string;
  tokenType?: string;
  userId: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export interface MessageResponse {
  message: string;
}

export interface ParsedApiError {
  message: string;
  status?: number;
  fieldErrors?: Record<string, string>;
  isNetworkError?: boolean;
}
