export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const EDUCATION_LEVELS = [
  "High School / Diploma",
  "Undergraduate (B.Tech / B.E / B.Sc / BCA)",
  "Postgraduate (M.Tech / M.Sc / MCA)",
  "Doctoral (PhD)",
  "Other",
];

export const STUDY_YEARS = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year",
  "5th Year",
  "Final Year",
  "Recent Graduate",
];

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return "Email address is required.";
  if (!EMAIL_REGEX.test(trimmed)) return "Please enter a valid email address.";
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) return "Password is required.";
  if (password.length < 8) return "Password must be at least 8 characters long.";
  if (!/[A-Z]/.test(password)) {
    return "Include at least one uppercase letter.";
  }
  if (!/[a-z]/.test(password)) {
    return "Include at least one lowercase letter.";
  }
  if (!/[0-9]/.test(password)) {
    return "Include at least one number.";
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return "Include at least one special character.";
  }
  return null;
}

export function getPasswordStrength(password: string): {
  score: number;
  label: string;
  barClass: string;
} {
  if (!password) return { score: 0, label: "", barClass: "bg-slate-200" };
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { score, label: "Weak", barClass: "bg-red-500" };
  if (score === 2) return { score, label: "Fair", barClass: "bg-amber-500" };
  if (score === 3) return { score, label: "Good", barClass: "bg-blue-500" };
  return { score, label: "Strong", barClass: "bg-emerald-600" };
}

/**
 * Ensures post-login redirect targets are strictly internal relative paths
 * to block open redirect attacks.
 */
export function getSafeRedirectPath(
  from: unknown,
  fallback: string
): string {
  if (
    typeof from === "string" &&
    from.startsWith("/") &&
    !from.startsWith("//") &&
    !from.startsWith("/\\")
  ) {
    return from;
  }
  return fallback;
}
