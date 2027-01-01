import { forwardRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

const FormInput = forwardRef(function FormInput(
  { label, type = "text", error, icon: Icon, ...props },
  ref,
) {
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === "password";
  const inputType = isPassword && showPassword ? "text" : type;

  return (
    <div className="w-full">
      <label className="mb-2 block text-sm font-medium">{label}</label>

      <div
        className={`flex items-center gap-3 rounded-xl
        border bg-[var(--surface)] px-4
        transition-all focus-within:ring-2
        focus-within:ring-indigo-500/20
        ${
          error
            ? "border-red-500"
            : "border-[var(--border)] focus-within:border-indigo-500"
        }`}
      >
        {Icon && <Icon size={18} className="text-[var(--muted)]" />}

        <input
          ref={ref}
          type={inputType}
          {...props}
          className="w-full py-3.5 bg-transparent outline-none
            text-[var(--foreground)]
            placeholder:text-[var(--muted)]"
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="text-[var(--muted)] hover:text-indigo-500"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
          </button>
        )}
      </div>

      {error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}
    </div>
  );
});

export default FormInput;
