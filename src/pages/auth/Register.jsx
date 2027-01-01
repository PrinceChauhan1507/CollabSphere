import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import AuthLayout from "../../components/common/AuthLayout";
import { useAuth } from "../../context/AuthContext";

const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Name must contain at least 2 characters"),

    email: z.string().trim().email("Enter a valid email address"),

    password: z
      .string()
      .min(8, "Password must contain at least 8 characters")
      .max(72, "Password is too long")
      .regex(/[A-Z]/, "Include at least one uppercase letter")
      .regex(/[0-9]/, "Include at least one number"),

    confirmPassword: z.string(),

    terms: z.boolean().refine((value) => value === true, {
      message: "You must accept the terms",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

function Register() {
  const { register: registerUser } = useAuth();

  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      terms: false,
    },
  });

  const onSubmit = async (data) => {
    setServerError("");
    setSuccessMessage("");

    try {
      await registerUser({
        name: data.name.trim(),
        email: data.email.trim().toLowerCase(),
        password: data.password,
      });

      setSuccessMessage(
        "Your account has been created successfully. You can now sign in.",
      );
    } catch (error) {
      setServerError(
        error.response?.data?.message ||
          "Registration failed. Please try again.",
      );
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Set up your account and bring your team's work together."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Server error */}
        {serverError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300"
          >
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        {/* Success message */}
        {successMessage && (
          <div
            role="status"
            className="rounded-md border border-[#cbd8c7] bg-[#edf2e9] px-4 py-3.5 text-sm text-[#405a44] dark:border-[#465b46] dark:bg-[#29352a] dark:text-[#d2e2ce]"
          >
            <div className="flex items-start gap-2">
              <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
              <span>{successMessage}</span>
            </div>

            <Link
              to="/login"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold underline underline-offset-4"
            >
              Continue to sign in
              <ArrowRight size={14} />
            </Link>
          </div>
        )}

        {/* Full name */}
        <div>
          <label
            htmlFor="register-name"
            className="mb-2 block text-[13px] font-medium text-[#444a41] dark:text-[#d6d9d0]"
          >
            Full name
          </label>

          <div className="relative">
            <User
              size={17}
              strokeWidth={1.7}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#969b91]"
            />

            <input
              id="register-name"
              type="text"
              placeholder="Your full name"
              autoComplete="name"
              {...register("name")}
              className="h-12 w-full rounded-md border border-[#deded5] bg-white pl-11 pr-4 text-sm text-[#30352e] outline-none transition-colors placeholder:text-[#a4a79f] hover:border-[#b9c2b4] focus:border-[#657d66] focus:ring-2 focus:ring-[#657d66]/10 dark:border-[#41473e] dark:bg-[#252a24] dark:text-[#f0f0e9] dark:placeholder:text-[#777e74] dark:focus:border-[#91a58e]"
            />
          </div>

          {errors.name && (
            <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
              {errors.name.message}
            </p>
          )}
        </div>

        {/* Email */}
        <div>
          <label
            htmlFor="register-email"
            className="mb-2 block text-[13px] font-medium text-[#444a41] dark:text-[#d6d9d0]"
          >
            Email address
          </label>

          <div className="relative">
            <Mail
              size={17}
              strokeWidth={1.7}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#969b91]"
            />

            <input
              id="register-email"
              type="email"
              placeholder="name@company.com"
              autoComplete="email"
              {...register("email")}
              className="h-12 w-full rounded-md border border-[#deded5] bg-white pl-11 pr-4 text-sm text-[#30352e] outline-none transition-colors placeholder:text-[#a4a79f] hover:border-[#b9c2b4] focus:border-[#657d66] focus:ring-2 focus:ring-[#657d66]/10 dark:border-[#41473e] dark:bg-[#252a24] dark:text-[#f0f0e9] dark:placeholder:text-[#777e74] dark:focus:border-[#91a58e]"
            />
          </div>

          {errors.email && (
            <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
              {errors.email.message}
            </p>
          )}
        </div>

        {/* Password */}
        <div>
          <label
            htmlFor="register-password"
            className="mb-2 block text-[13px] font-medium text-[#444a41] dark:text-[#d6d9d0]"
          >
            Password
          </label>

          <div className="relative">
            <Lock
              size={17}
              strokeWidth={1.7}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#969b91]"
            />

            <input
              id="register-password"
              type={showPassword ? "text" : "password"}
              placeholder="Create a strong password"
              autoComplete="new-password"
              {...register("password")}
              className="h-12 w-full rounded-md border border-[#deded5] bg-white pl-11 pr-12 text-sm text-[#30352e] outline-none transition-colors placeholder:text-[#a4a79f] hover:border-[#b9c2b4] focus:border-[#657d66] focus:ring-2 focus:ring-[#657d66]/10 dark:border-[#41473e] dark:bg-[#252a24] dark:text-[#f0f0e9] dark:placeholder:text-[#777e74] dark:focus:border-[#91a58e]"
            />

            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#92978d] hover:text-[#526b58]"
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>

          {errors.password && (
            <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
              {errors.password.message}
            </p>
          )}

          <p className="mt-2 text-[11px] leading-5 text-[#999d94]">
            Minimum 8 characters, including one uppercase letter and one number.
          </p>
        </div>

        {/* Confirm password */}
        <div>
          <label
            htmlFor="register-confirm-password"
            className="mb-2 block text-[13px] font-medium text-[#444a41] dark:text-[#d6d9d0]"
          >
            Confirm password
          </label>

          <div className="relative">
            <Lock
              size={17}
              strokeWidth={1.7}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#969b91]"
            />

            <input
              id="register-confirm-password"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Enter your password again"
              autoComplete="new-password"
              {...register("confirmPassword")}
              className="h-12 w-full rounded-md border border-[#deded5] bg-white pl-11 pr-12 text-sm text-[#30352e] outline-none transition-colors placeholder:text-[#a4a79f] hover:border-[#b9c2b4] focus:border-[#657d66] focus:ring-2 focus:ring-[#657d66]/10 dark:border-[#41473e] dark:bg-[#252a24] dark:text-[#f0f0e9] dark:placeholder:text-[#777e74] dark:focus:border-[#91a58e]"
            />

            <button
              type="button"
              onClick={() => setShowConfirmPassword((current) => !current)}
              aria-label={
                showConfirmPassword
                  ? "Hide confirm password"
                  : "Show confirm password"
              }
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#92978d] hover:text-[#526b58]"
            >
              {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>

          {errors.confirmPassword && (
            <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        {/* Terms */}
        <div>
          <label className="flex cursor-pointer items-start gap-2.5">
            <input
              type="checkbox"
              {...register("terms")}
              className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded accent-[#526b58]"
            />

            <span className="text-xs leading-5 text-[#777d72] dark:text-[#a5aaa1]">
              I agree to the Terms of Service and Privacy Policy.
            </span>
          </label>

          {errors.terms && (
            <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
              {errors.terms.message}
            </p>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting || Boolean(successMessage)}
          className="group flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#344b38] text-sm font-medium text-white transition-colors hover:bg-[#405a44] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#526b58] dark:hover:bg-[#607b65]"
        >
          {isSubmitting
            ? "Creating account..."
            : successMessage
              ? "Account created"
              : "Create account"}

          {!isSubmitting && !successMessage && (
            <ArrowRight
              size={17}
              className="transition-transform group-hover:translate-x-1"
            />
          )}
        </button>
      </form>

      {/* Sign in link */}
      <div className="mt-8 border-t border-[#e7e6df] pt-6 dark:border-[#383d36]">
        <p className="text-center text-sm text-[#858980] dark:text-[#a5aaa1]">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-[#526b58] hover:underline dark:text-[#b4c6af]"
          >
            Sign in
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}

export default Register;
