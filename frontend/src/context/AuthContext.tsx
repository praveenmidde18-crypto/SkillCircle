
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  loginUser,
  logoutUser,
  registerUser,
  refreshSession,
} from "../services/authApi";

import {
  registerAuthCallbacks,
  setAccessToken,
  getAccessToken,
} from "../services/apiClient";

import {
  AuthUser,
  LoginRequest,
  MessageResponse,
  RegisterRequest,
} from "../types/auth";

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  login: (payload: LoginRequest) => Promise<AuthUser>;
  register: (
    payload: RegisterRequest
  ) => Promise<MessageResponse & {
    autoSignedIn: boolean;
    user?: AuthUser;
  }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<AuthUser | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  // Clear authentication session
  const clearSession = useCallback(() => {
    setAccessToken(null);
    setUser(null);
  }, []);

  // Restore session using HttpOnly refresh cookie
  const restoreSession = useCallback(async (): Promise<AuthUser | null> => {
    try {
      const response = await refreshSession();

      if (!response.accessToken) {
        throw new Error("Access token was not returned.");
      }

      setAccessToken(response.accessToken);

      const authenticatedUser: AuthUser = {
        id: String(response.userId),
        fullName: response.name,
        email: response.email,
        role: response.role,
      };

      setUser(authenticatedUser);

      return authenticatedUser;
    } catch {
      clearSession();
      return null;
    }
  }, [clearSession]);

  // Register automatic token refresh callback
  useEffect(() => {
    registerAuthCallbacks({
      onRefresh: async () => {
        const restoredUser = await restoreSession();

        return restoredUser ? getAccessToken() : null;
      },
      onAuthFailure: clearSession,
    });

    // Restore login after browser refresh
    restoreSession().finally(() => {
      setIsInitializing(false);
    });
  }, [restoreSession, clearSession]);

  // Login
  const login = useCallback(
    async (payload: LoginRequest): Promise<AuthUser> => {
      const response = await loginUser(payload);

      if (!response.accessToken) {
        throw new Error("Access token was not returned.");
      }

      setAccessToken(response.accessToken);

      const authenticatedUser: AuthUser = {
        id: String(response.userId),
        fullName: response.name,
        email: response.email,
        role: response.role,
      };

      setUser(authenticatedUser);

      return authenticatedUser;
    },
    []
  );

  // Registration
  const register = useCallback(
    async (payload: RegisterRequest) => {
      const response = await registerUser(payload);

      if (
        response.accessToken &&
        response.userId !== undefined
      ) {
        const registeredUser: AuthUser = {
          id: String(response.userId),
          fullName: response.name || payload.fullName,
          email: response.email || payload.email,
          role: response.role || "STUDENT",
        };

        setAccessToken(response.accessToken);
        setUser(registeredUser);

        return {
          message: response.message || "Registration complete.",
          autoSignedIn: true,
          user: registeredUser,
        };
      }

      return {
        message:
          response.message ||
          "Account created successfully. Please sign in.",
        autoSignedIn: false,
      };
    },
    []
  );

  // Logout
  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } finally {
      clearSession();
    }
  }, [clearSession]);

  // Refresh current user
  const refreshUser = useCallback(async () => {
    return restoreSession();
  }, [restoreSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isInitializing,
      login,
      register,
      logout,
      refreshUser,
    }),
    [
      user,
      isInitializing,
      login,
      register,
      logout,
      refreshUser,
    ]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }

  return ctx;
}
