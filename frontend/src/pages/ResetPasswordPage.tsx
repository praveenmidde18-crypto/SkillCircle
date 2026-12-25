import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AlertCircle, Loader2 } from "lucide-react";
import AuthLayout from "../components/auth/AuthLayout";
import PasswordField from "../components/auth/PasswordField";
import { resetPassword } from "../services/authApi";
import { parseApiError } from "../services/apiClient";
import { validatePassword } from "../utils/validation";

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialToken = searchParams.get("token") || "";
  const [token, setToken] = useState(initialToken);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const errors: Record<string, string> = {};
    if (!token.trim()) {
      errors.token = "Reset token is required.";
    }
    const passErr = validatePassword(newPassword);
    if (passErr) errors.newPassword = passErr;
    if (!confirmPassword) {
      errors.confirmPassword = "Please confirm your new password.";
    } else if (newPassword !== confirmPassword) {
      errors.confirmPassword = "Passwords do not match.";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validate() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const response = await resetPassword({
        token: token.trim(),
        newPassword,
        confirmPassword,
      });
      navigate("/login", {
        replace: true,
        state: {
          message:
            response?.message ||
            "Your password has been updated. Please sign in with your new password.",
        },
      });
    } catch (error) {
      const parsed = parseApiError(error);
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
      title="Set a new password"
      subtitle="Choose a strong password to secure your SkillCircle account."
      panelTitle="Protect your learning progress."
      panelDescription="Passwords are hashed securely on the server before storage. After resetting, sign in again to refresh your active session."
      footer={
        <>
          Back to{" "}
          <Link
            to="/login"
            className="font-semibold text-[#1D4ED8] hover:text-[#1E3A8A]"
          >
            Sign in
          </Link>
        </>
      }
    >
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
        {!initialToken && (
          <div>
            <label
              htmlFor="reset-token"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Reset token
            </label>
            <input
              id="reset-token"
              name="token"
              type="text"
              value={token}
              onChange={(e) => {
                setToken(e.target.value);
                if (fieldErrors.token) {
                  setFieldErrors((prev) => ({ ...prev, token: "" }));
                }
              }}
              placeholder="Paste token from your reset email"
              disabled={isSubmitting}
              required
              aria-invalid={Boolean(fieldErrors.token)}
              className={`w-full h-11 px-3.5 text-sm bg-[#F8FAFC] border rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white transition-colors font-mono ${
                fieldErrors.token
                  ? "border-red-400 focus:border-red-500"
                  : "border-slate-200 focus:border-[#1D4ED8]"
              }`}
            />
            {fieldErrors.token && (
              <p role="alert" className="mt-1.5 text-xs text-red-700">
                {fieldErrors.token}
              </p>
            )}
          </div>
        )}

        <PasswordField
          id="reset-new-password"
          label="New Password"
          value={newPassword}
          onChange={(val) => {
            setNewPassword(val);
            if (fieldErrors.newPassword) {
              setFieldErrors((prev) => ({ ...prev, newPassword: "" }));
            }
          }}
          placeholder="8+ chars, upper, lower, number, symbol"
          autoComplete="new-password"
          error={fieldErrors.newPassword}
          disabled={isSubmitting}
          showStrength
        />

        <PasswordField
          id="reset-confirm-password"
          label="Confirm New Password"
          value={confirmPassword}
          onChange={(val) => {
            setConfirmPassword(val);
            if (fieldErrors.confirmPassword) {
              setFieldErrors((prev) => ({ ...prev, confirmPassword: "" }));
            }
          }}
          placeholder="Re-enter your new password"
          autoComplete="new-password"
          error={
            fieldErrors.confirmPassword ||
            (confirmPassword.length > 0 && newPassword !== confirmPassword
              ? "Passwords do not match."
              : undefined)
          }
          disabled={isSubmitting}
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-11 inline-flex items-center justify-center gap-2 px-5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:bg-blue-300 rounded-xl transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Updating password...</span>
            </>
          ) : (
            <span>Reset Password</span>
          )}
        </button>
      </form>
    </AuthLayout>
  );
}
