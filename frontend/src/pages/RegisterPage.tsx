import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { AlertCircle, Loader2 } from "lucide-react";
import AuthLayout from "../components/auth/AuthLayout";
import PasswordField from "../components/auth/PasswordField";
import { useAuth } from "../context/AuthContext";
import { parseApiError } from "../services/apiClient";
import {
  EDUCATION_LEVELS,
  STUDY_YEARS,
  validateEmail,
  validatePassword,
} from "../utils/validation";

export default function RegisterPage() {
  const { register, isAuthenticated, user, isInitializing } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [collegeName, setCollegeName] = useState("");
  const [educationLevel, setEducationLevel] = useState("");
  const [currentYearOfStudy, setCurrentYearOfStudy] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isInitializing && isAuthenticated && user) {
    return (
      <Navigate to={user.role === "ADMIN" ? "/admin" : "/dashboard"} replace />
    );
  }

  const clearFieldError = (field: string) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const validate = () => {
    const errors: Record<string, string> = {};

    if (!fullName.trim() || fullName.trim().length < 2) {
      errors.fullName = "Please enter your full name.";
    }

    const emailErr = validateEmail(email);
    if (emailErr) errors.email = emailErr;

    if (!collegeName.trim() || collegeName.trim().length < 2) {
      errors.collegeName = "Please enter your college or university name.";
    }

    if (!educationLevel) {
      errors.educationLevel = "Please select your education level.";
    }

    if (!currentYearOfStudy) {
      errors.currentYearOfStudy = "Please select your current year of study.";
    }

    const passErr = validatePassword(password);
    if (passErr) errors.password = passErr;

    if (!confirmPassword) {
      errors.confirmPassword = "Please confirm your password.";
    } else if (password !== confirmPassword) {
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
      const result = await register({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
        confirmPassword,
        collegeName: collegeName.trim(),
        educationLevel,
        currentYearOfStudy,
      });

      if (result.autoSignedIn && result.user) {
        navigate(result.user.role === "ADMIN" ? "/admin" : "/dashboard", {
          replace: true,
        });
      } else {
        navigate("/login", {
          replace: true,
          state: {
            email: email.trim().toLowerCase(),
            message:
              result.message ||
              "Account created successfully. Please sign in with your new credentials.",
          },
        });
      }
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
      title="Create student account"
      subtitle="Register to save custom career roadmaps, track coursework, and manage study milestones."
      panelTitle="Built for university students preparing for tech careers."
      panelDescription="Tell us your education background once and organize structured, free roadmaps tailored to your target software, data, or cloud role."
      footer={
        <>
          Already have an account?{" "}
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
        <div>
          <label
            htmlFor="reg-fullname"
            className="block text-sm font-medium text-slate-800 mb-1.5"
          >
            Full Name
          </label>
          <input
            id="reg-fullname"
            name="fullName"
            type="text"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              clearFieldError("fullName");
            }}
            placeholder="Aarav Sharma"
            autoComplete="name"
            disabled={isSubmitting}
            required
            aria-invalid={Boolean(fieldErrors.fullName)}
            className={`w-full h-11 px-3.5 text-sm bg-[#F8FAFC] border rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white transition-colors ${
              fieldErrors.fullName
                ? "border-red-400 focus:border-red-500"
                : "border-slate-200 focus:border-[#1D4ED8]"
            }`}
          />
          {fieldErrors.fullName && (
            <p role="alert" className="mt-1.5 text-xs text-red-700">
              {fieldErrors.fullName}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="reg-email"
            className="block text-sm font-medium text-slate-800 mb-1.5"
          >
            Email Address
          </label>
          <input
            id="reg-email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearFieldError("email");
            }}
            placeholder="you@college.edu"
            autoComplete="email"
            disabled={isSubmitting}
            required
            aria-invalid={Boolean(fieldErrors.email)}
            className={`w-full h-11 px-3.5 text-sm bg-[#F8FAFC] border rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white transition-colors ${
              fieldErrors.email
                ? "border-red-400 focus:border-red-500"
                : "border-slate-200 focus:border-[#1D4ED8]"
            }`}
          />
          {fieldErrors.email && (
            <p role="alert" className="mt-1.5 text-xs text-red-700">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="reg-college"
            className="block text-sm font-medium text-slate-800 mb-1.5"
          >
            College Name
          </label>
          <input
            id="reg-college"
            name="collegeName"
            type="text"
            value={collegeName}
            onChange={(e) => {
              setCollegeName(e.target.value);
              clearFieldError("collegeName");
            }}
            placeholder="e.g., National Institute of Technology"
            autoComplete="organization"
            disabled={isSubmitting}
            required
            aria-invalid={Boolean(fieldErrors.collegeName)}
            className={`w-full h-11 px-3.5 text-sm bg-[#F8FAFC] border rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white transition-colors ${
              fieldErrors.collegeName
                ? "border-red-400 focus:border-red-500"
                : "border-slate-200 focus:border-[#1D4ED8]"
            }`}
          />
          {fieldErrors.collegeName && (
            <p role="alert" className="mt-1.5 text-xs text-red-700">
              {fieldErrors.collegeName}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="reg-edu"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Education Level
            </label>
            <select
              id="reg-edu"
              name="educationLevel"
              value={educationLevel}
              onChange={(e) => {
                setEducationLevel(e.target.value);
                clearFieldError("educationLevel");
              }}
              disabled={isSubmitting}
              required
              aria-invalid={Boolean(fieldErrors.educationLevel)}
              className={`w-full h-11 px-3 text-sm bg-[#F8FAFC] border rounded-xl text-slate-900 focus:bg-white transition-colors cursor-pointer ${
                fieldErrors.educationLevel
                  ? "border-red-400 focus:border-red-500"
                  : "border-slate-200 focus:border-[#1D4ED8]"
              }`}
            >
              <option value="">Select level</option>
              {EDUCATION_LEVELS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            {fieldErrors.educationLevel && (
              <p role="alert" className="mt-1.5 text-xs text-red-700">
                {fieldErrors.educationLevel}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="reg-year"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Current Year of Study
            </label>
            <select
              id="reg-year"
              name="currentYearOfStudy"
              value={currentYearOfStudy}
              onChange={(e) => {
                setCurrentYearOfStudy(e.target.value);
                clearFieldError("currentYearOfStudy");
              }}
              disabled={isSubmitting}
              required
              aria-invalid={Boolean(fieldErrors.currentYearOfStudy)}
              className={`w-full h-11 px-3 text-sm bg-[#F8FAFC] border rounded-xl text-slate-900 focus:bg-white transition-colors cursor-pointer ${
                fieldErrors.currentYearOfStudy
                  ? "border-red-400 focus:border-red-500"
                  : "border-slate-200 focus:border-[#1D4ED8]"
              }`}
            >
              <option value="">Select year</option>
              {STUDY_YEARS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            {fieldErrors.currentYearOfStudy && (
              <p role="alert" className="mt-1.5 text-xs text-red-700">
                {fieldErrors.currentYearOfStudy}
              </p>
            )}
          </div>
        </div>

        <PasswordField
          id="reg-password"
          label="Password"
          value={password}
          onChange={(val) => {
            setPassword(val);
            clearFieldError("password");
            if (confirmPassword && val === confirmPassword) {
              clearFieldError("confirmPassword");
            }
          }}
          placeholder="8+ chars, upper, lower, number, symbol"
          autoComplete="new-password"
          error={fieldErrors.password}
          disabled={isSubmitting}
          showStrength
        />

        <PasswordField
          id="reg-confirm-password"
          label="Confirm Password"
          value={confirmPassword}
          onChange={(val) => {
            setConfirmPassword(val);
            clearFieldError("confirmPassword");
          }}
          placeholder="Re-enter your password"
          autoComplete="new-password"
          error={
            fieldErrors.confirmPassword ||
            (confirmPassword.length > 0 && password !== confirmPassword
              ? "Passwords do not match."
              : undefined)
          }
          disabled={isSubmitting}
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 w-full h-11 inline-flex items-center justify-center gap-2 px-5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] active:bg-[#1E3A8A] disabled:bg-blue-300 rounded-xl transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Creating account...</span>
            </>
          ) : (
            <span>Create Account</span>
          )}
        </button>
      </form>
    </AuthLayout>
  );
}
