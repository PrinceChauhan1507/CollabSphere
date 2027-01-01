import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, Lock, ArrowRight, Eye, EyeOff, AlertCircle } from "lucide-react";

import AuthLayout from "../../components/common/AuthLayout";
import FormInput from "../../components/common/FormInput";
import { useAuth } from "../../context/AuthContext";

const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must contain at least 8 characters"),
  rememberMe: z.boolean().optional(),
});

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  const onSubmit = async (data) => {
    setServerError("");

    try {
      await login({
        email: data.email,
        password: data.password,
      });

      navigate("/dashboard", { replace: true });
    } catch (error) {
      setServerError(
        error.response?.data?.message ||
          "Unable to sign in. Check your credentials and try again.",
      );
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to continue where your team left off."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Email */}
        <div>
          <label
            htmlFor="login-email"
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
              id="login-email"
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
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="text-[13px] font-medium text-[#444a41] dark:text-[#d6d9d0]"
            >
              Password
            </label>

            <Link
              to="/forgot-password"
              className="text-xs font-medium text-[#657d66] transition-colors hover:text-[#405a44] dark:text-[#a8bca5] dark:hover:text-[#c6d5c2]"
            >
              Forgot password?
            </Link>
          </div>

          <div className="relative">
            <Lock
              size={17}
              strokeWidth={1.7}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#969b91]"
            />

            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              autoComplete="current-password"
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
        </div>

        {/* Remember me */}
        <label className="flex cursor-pointer items-center gap-2.5">
          <input
            type="checkbox"
            {...register("rememberMe")}
            className="h-4 w-4 cursor-pointer rounded accent-[#526b58]"
          />

          <span className="text-xs text-[#777d72] dark:text-[#a5aaa1]">
            Remember me
          </span>
        </label>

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

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="group flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#344b38] text-sm font-medium text-white transition-colors hover:bg-[#405a44] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#526b58] dark:hover:bg-[#607b65]"
        >
          {isSubmitting ? "Signing in..." : "Sign in"}

          {!isSubmitting && (
            <ArrowRight
              size={17}
              className="transition-transform group-hover:translate-x-1"
            />
          )}
        </button>
      </form>

      {/* Registration link */}
      <div className="mt-9 border-t border-[#e7e6df] pt-6 dark:border-[#383d36]">
        <p className="text-center text-sm text-[#858980] dark:text-[#a5aaa1]">
          New to CollabSphere?{" "}
          <Link
            to="/register"
            className="font-semibold text-[#526b58] hover:underline dark:text-[#b4c6af]"
          >
            Create an account
          </Link>
        </p>
      </div>

      <p className="mt-8 text-center text-[11px] leading-5 text-[#a0a39b]">
        By continuing, you agree to use CollabSphere responsibly.
      </p>
    </AuthLayout>
  );
}

export default Login;
