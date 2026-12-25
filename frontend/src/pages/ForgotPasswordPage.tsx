import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import AuthLayout from "../components/auth/AuthLayout";
import { forgotPassword } from "../services/authApi";
import { parseApiError } from "../services/apiClient";
import { validateEmail } from "../utils/validation";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const err = validateEmail(email);
    setEmailError(err);
    if (err || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const response = await forgotPassword({
        email: email.trim().toLowerCase(),
      });
      setSuccessMessage(
        response?.message ||
          "If an account exists for that email address, we have sent password reset instructions."
      );
    } catch (error) {
      setSubmitError(parseApiError(error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter the email address registered with your SkillCircle account and we will send a reset link."
      panelTitle="Quick, secure account recovery."
      panelDescription="Reset tokens expire automatically and are verified strictly by the Java Spring Boot backend."
      footer={
        <>
          Remembered your password?{" "}
          <Link
            to="/login"
            className="font-semibold text-[#1D4ED8] hover:text-[#1E3A8A]"
          >
            Back to sign in
          </Link>
        </>
      }
    >
      {successMessage ? (
        <div className="space-y-5">
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] px-4 py-4 text-sm text-[#1E3A8A] leading-relaxed"
          >
            <CheckCircle2 className="w-5 h-5 mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">Check your inbox</p>
              <p className="mt-1">{successMessage}</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              to="/reset-password"
              className="flex-1 h-11 inline-flex items-center justify-center px-4 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors"
            >
              I Have a Reset Token
            </Link>
            <button
              type="button"
              onClick={() => {
                setSuccessMessage(null);
                setSubmitError(null);
              }}
              className="h-11 px-4 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
            >
              Try Another Email
            </button>
          </div>
        </div>
      ) : (
        <>
          {submitError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800"
            >
              <AlertCircle
                className="w-4 h-4 mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <span>{submitError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="forgot-email"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                Registered email address
              </label>
              <input
                id="forgot-email"
                name="email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) setEmailError(null);
                }}
                placeholder="you@college.edu"
                autoComplete="email"
                disabled={isSubmitting}
                required
                aria-invalid={Boolean(emailError)}
                className={`w-full h-11 px-3.5 text-sm bg-[#F8FAFC] border rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white transition-colors ${
                  emailError
                    ? "border-red-400 focus:border-red-500"
                    : "border-slate-200 focus:border-[#1D4ED8]"
                }`}
              />
              {emailError && (
                <p role="alert" className="mt-1.5 text-xs text-red-700">
                  {emailError}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-11 inline-flex items-center justify-center gap-2 px-5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:bg-blue-300 rounded-xl transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Sending link...</span>
                </>
              ) : (
                <span>Send Reset Instructions</span>
              )}
            </button>
          </form>
        </>
      )}
    </AuthLayout>
  );
}
