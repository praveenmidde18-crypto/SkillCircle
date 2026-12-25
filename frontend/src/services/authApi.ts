
import {
  AuthResponse,
  AuthUser,
  ForgotPasswordRequest,
  LoginRequest,
  MessageResponse,
  RegisterRequest,
  ResetPasswordRequest,
} from "../types/auth";

import { apiClient } from "./apiClient";

/**
 * Spring Boot Authentication API integration layer.
 * Uses VITE_API_BASE_URL configured on the shared Axios client.
 */

// Register a new user
export async function registerUser(
  payload: RegisterRequest
): Promise<MessageResponse & Partial<AuthResponse>> {
  const { data } = await apiClient.post<
    MessageResponse & Partial<AuthResponse>
  >("/api/v1/auth/register", {
    name: payload.fullName,
    email: payload.email,
    password: payload.password,
  });

  return data;
}

// Login existing user
export async function loginUser(
  payload: LoginRequest
): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>(
    "/api/v1/auth/login",
    {
      email: payload.email,
      password: payload.password,
    }
  );

  return data;
}

// Refresh authentication session
export async function refreshSession(): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>(
    "/api/v1/auth/refresh",
    {}
  );

  return data;
}

// Forgot password
export async function forgotPassword(
  payload: ForgotPasswordRequest
): Promise<MessageResponse> {
  const { data } = await apiClient.post<MessageResponse>(
    "/api/v1/auth/forgot-password",
    payload
  );

  return data;
}

// Reset password
export async function resetPassword(
  payload: ResetPasswordRequest
): Promise<MessageResponse> {
  const { data } = await apiClient.post<MessageResponse>(
    "/api/v1/auth/reset-password",
    payload
  );

  return data;
}

// Fetch currently logged-in user
export async function fetchCurrentUser(): Promise<AuthUser> {
  const { data } = await apiClient.get<AuthUser>(
    "/api/v1/auth/me"
  );

  return data;
}

// Logout user
export async function logoutUser(): Promise<void> {
  try {
    await apiClient.post("/api/v1/auth/logout", {});
  } catch {
    // Local logout is handled by AuthContext.
  }
}
