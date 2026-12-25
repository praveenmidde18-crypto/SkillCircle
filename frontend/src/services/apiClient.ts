import axios, {
  AxiosError,
  AxiosInstance,
  InternalAxiosRequestConfig,
} from "axios";
import { ParsedApiError } from "../types/auth";

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(
  /\/$/,
  ""
);

/**
 * Access tokens are kept strictly in JavaScript memory (never in localStorage
 * or sessionStorage). Session persistence across reloads relies on an HttpOnly
 * refresh cookie issued by the Java Spring Boot backend via POST /api/v1/auth/refresh.
 */
let inMemoryAccessToken: string | null = null;
let refreshHandler: (() => Promise<string | null>) | null = null;
let authFailureHandler: (() => void) | null = null;
let activeRefreshPromise: Promise<string | null> | null = null;

export function setAccessToken(token: string | null): void {
  inMemoryAccessToken = token;
}

export function getAccessToken(): string | null {
  return inMemoryAccessToken;
}

export function registerAuthCallbacks(callbacks: {
  onRefresh: () => Promise<string | null>;
  onAuthFailure: () => void;
}): void {
  refreshHandler = callbacks.onRefresh;
  authFailureHandler = callbacks.onAuthFailure;
}

const AUTH_BYPASS_REFRESH_PATHS = [
  "/api/v1/auth/login",
  "/api/v1/auth/register",
  "/api/v1/auth/refresh",
  "/api/v1/auth/forgot-password",
  "/api/v1/auth/reset-password",
  "/api/v1/auth/logout",
];

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 20000,
});

apiClient.interceptors.request.use((config) => {
  if (inMemoryAccessToken) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${inMemoryAccessToken}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalConfig = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status;
    const requestUrl = originalConfig?.url || "";
    const shouldSkipRefresh = AUTH_BYPASS_REFRESH_PATHS.some((path) =>
      requestUrl.includes(path)
    );

    if (
      status === 401 &&
      originalConfig &&
      !originalConfig._retry &&
      !shouldSkipRefresh &&
      refreshHandler
    ) {
      originalConfig._retry = true;

      try {
        if (!activeRefreshPromise) {
          activeRefreshPromise = refreshHandler().finally(() => {
            activeRefreshPromise = null;
          });
        }
        const newAccessToken = await activeRefreshPromise;
        if (newAccessToken) {
          originalConfig.headers = originalConfig.headers ?? {};
          originalConfig.headers.Authorization = `Bearer ${newAccessToken}`;
          return apiClient(originalConfig);
        }
      } catch {
        // Fall through to auth failure handler
      }

      if (authFailureHandler) {
        authFailureHandler();
      }
    }

    return Promise.reject(error);
  }
);

export function parseApiError(error: unknown): ParsedApiError {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const data = error.response?.data as
      | {
          message?: string;
          error?: string;
          fieldErrors?: Record<string, string>;
          errors?: Array<{ field?: string; defaultMessage?: string; message?: string }>;
        }
      | undefined;

    if (!error.response) {
      const targetHint = API_BASE_URL
        ? `at ${API_BASE_URL}`
        : "configured in VITE_API_BASE_URL";
      return {
        message: `Unable to reach the authentication server (${targetHint}). Ensure the Java Spring Boot backend is running and CORS is enabled.`,
        isNetworkError: true,
      };
    }

    const fieldErrors: Record<string, string> = {};
    if (data?.fieldErrors && typeof data.fieldErrors === "object") {
      Object.assign(fieldErrors, data.fieldErrors);
    }
    if (Array.isArray(data?.errors)) {
      for (const item of data.errors) {
        if (item.field && (item.defaultMessage || item.message)) {
          fieldErrors[item.field] = String(item.defaultMessage || item.message);
        }
      }
    }

    let message =
      typeof data?.message === "string" && data.message.trim()
        ? data.message
        : typeof data?.error === "string" && data.error.trim()
          ? data.error
          : "";

    if (!message) {
      if (status === 400) message = "Please check the highlighted form fields and try again.";
      else if (status === 401) message = "Invalid email or password. Please try again.";
      else if (status === 403) message = "You do not have permission to access this resource.";
      else if (status === 404) message = "The requested authentication endpoint was not found on the server.";
      else if (status === 409) message = "An account with this email address already exists.";
      else if (status === 429) message = "Too many attempts. Please wait a moment and try again.";
      else if (status && status >= 500) message = "The server encountered an error. Please try again shortly.";
      else message = "Something went wrong. Please try again.";
    }

    return {
      message,
      status,
      fieldErrors: Object.keys(fieldErrors).length > 0 ? fieldErrors : undefined,
    };
  }

  if (error instanceof Error) {
    return { message: error.message };
  }

  return { message: "An unexpected error occurred. Please try again." };
}
