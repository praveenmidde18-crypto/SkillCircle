import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import AuthLayout from "../components/auth/AuthLayout";
import PasswordField from "../components/auth/PasswordField";
import { useAuth } from "../context/AuthContext";
import { parseApiError } from "../services/apiClient";
import { getSafeRedirectPath, validateEmail } from "../utils/validation";

interface LocationState {
  from?: string;
  message?: string;
  email?: string;
}

export default function LoginPage() {
  const { login, isAuthenticated, user, isInitializing } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as LocationState | null) || null;

  const [email, setEmail] = useState(state?.email || "");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isInitializing && isAuthenticated && user) {
    const target = user.role === "ADMIN" ? "/admin" : "/dashboard";
    return <Navigate to={target} replace />;
  }

  const validate = () => {
    const errors: Record<string, string> = {};
    const emailErr = validateEmail(email);
    if (emailErr) errors.email = emailErr;
    if (!password) errors.password = "Password is required.";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validate() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const authenticatedUser = await login({
        email: email.trim().toLowerCase(),
        password,
        rememberMe,
      });

      const defaultHome =
        authenticatedUser.role === "ADMIN" ? "/admin" : "/dashboard";
      const safeFrom = getSafeRedirectPath(state?.from, defaultHome);

      // Ensure ADMIN lands on /admin and STUDENT cannot be redirected to /admin
      const destination =
        authenticatedUser.role === "ADMIN" && safeFrom === "/dashboard"
          ? "/admin"
          : authenticatedUser.role === "STUDENT" && safeFrom.startsWith("/admin")
            ? "/dashboard"
            : safeFrom;

      navigate(destination, { replace: true });
    } catch (err) {
      const parsed = parseApiError(err);
      setSubmitError(parsed.message);
      if (parsed.fieldErrors) {
        setFieldErrors((prev) => ({ ...prev, ...parsed.fieldErrors }));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in with your SkillCircle account to access your saved roadmaps and progress."
      panelTitle="Pick up right where you left off."
      panelDescription="Your personal learning roadmap, completed coursework, project checklists, and study notes stay organized in one place."
      footer={
        <>
          New to SkillCircle?{" "}
          <Link
            to="/register"
            className="font-semibold text-[#1D4ED8] hover:text-[#1E3A8A]"
          >
            Create a student account
          </Link>
        </>
      }
    >
      {state?.message && !submitError && (
        <div
          role="status"
          className="mb-5 flex items-start gap-2.5 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] px-4 py-3 text-sm text-[#1E3A8A]"
        >
          <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{state.message}</span>
        </div>
      )}

      {submitError && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="block text-sm font-medium text-slate-800 mb-1.5"
          >
            Email address
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) {
                setFieldErrors((prev) => ({ ...prev, email: "" }));
              }
            }}
            placeholder="you@college.edu"
            autoComplete="email"
            disabled={isSubmitting}
            required
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
            className={`w-full h-11 px-3.5 text-sm bg-[#F8FAFC] border rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white transition-colors disabled:opacity-60 ${
              fieldErrors.email
                ? "border-red-400 focus:border-red-500"
                : "border-slate-200 focus:border-[#1D4ED8]"
            }`}
          />
          {fieldErrors.email && (
            <p
              id="login-email-error"
              role="alert"
              className="mt-1.5 text-xs text-red-700"
            >
              {fieldErrors.email}
            </p>
          )}
        </div>

        <PasswordField
          id="login-password"
          label="Password"
          value={password}
          onChange={(val) => {
            setPassword(val);
            if (fieldErrors.password) {
              setFieldErrors((prev) => ({ ...prev, password: "" }));
            }
          }}
          placeholder="Enter your password"
          autoComplete="current-password"
          error={fieldErrors.password}
          disabled={isSubmitting}
        />

        <div className="flex items-center justify-between gap-3 pt-1">
          <label className="inline-flex items-center gap-2 text-sm text-slate-600 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              disabled={isSubmitting}
              className="w-4 h-4 rounded border-slate-300 text-[#1D4ED8] focus:ring-[#1D4ED8] accent-[#1D4ED8] cursor-pointer"
            />
            <span>Remember me</span>
          </label>

          <Link
            to="/forgot-password"
            className="text-sm font-medium text-[#1D4ED8] hover:text-[#1E3A8A] whitespace-nowrap"
          >
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 w-full h-11 inline-flex items-center justify-center gap-2 px-5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] active:bg-[#1E3A8A] disabled:bg-blue-300 rounded-xl transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Signing in...</span>
            </>
          ) : (
            <span>Sign In</span>
          )}
        </button>
      </form>
    </AuthLayout>
  );
}
