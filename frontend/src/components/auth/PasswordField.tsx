import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { getPasswordStrength } from "../../utils/validation";

interface PasswordFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  error?: string;
  disabled?: boolean;
  showStrength?: boolean;
  required?: boolean;
}

export default function PasswordField({
  id,
  label,
  value,
  onChange,
  placeholder = "Enter password",
  autoComplete = "current-password",
  error,
  disabled = false,
  showStrength = false,
  required = true,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const strength = showStrength ? getPasswordStrength(value) : null;

  return (
    <div>
      <label
        htmlFor={id}
        className="block text-sm font-medium text-slate-800 mb-1.5"
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`w-full h-11 pl-3.5 pr-11 text-sm bg-[#F8FAFC] border rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white transition-colors disabled:opacity-60 ${
            error
              ? "border-red-400 focus:border-red-500"
              : "border-slate-200 focus:border-[#1D4ED8]"
          }`}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          disabled={disabled}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 transition-colors cursor-pointer disabled:opacity-50"
        >
          {visible ? (
            <EyeOff className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Eye className="w-4 h-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {showStrength && value.length > 0 && strength && (
        <div className="mt-2 space-y-1">
          <div className="grid grid-cols-4 gap-1.5">
            {[1, 2, 3, 4].map((step) => (
              <span
                key={step}
                className={`h-1 rounded-full transition-colors ${
                  step <= strength.score ? strength.barClass : "bg-slate-200"
                }`}
              />
            ))}
          </div>
          <p className="text-xs text-slate-500">
            Password strength:{" "}
            <span className="font-medium text-slate-700">{strength.label}</span>
          </p>
        </div>
      )}

      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
