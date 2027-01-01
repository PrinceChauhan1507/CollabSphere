import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, ArrowLeft } from "lucide-react";

import AuthLayout from "../../components/common/AuthLayout";
import FormInput from "../../components/common/FormInput";

const schema = z.object({
  email: z.string().email("Enter a valid email address"),
});

function ForgotPassword() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data) => {
    console.log("Password reset requested for:", data.email);

    alert(
      "Email validation successful. Password reset service will be connected later.",
    );
  };

  return (
    <AuthLayout
      title="Forgot password?"
      subtitle="Enter your registered email to request a password reset."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <FormInput
          label="Email address"
          type="email"
          placeholder="you@example.com"
          icon={Mail}
          error={errors.email?.message}
          {...register("email")}
        />

        <button
          type="submit"
          className="w-full rounded-xl bg-indigo-600
            py-3.5 font-semibold text-white
            hover:bg-indigo-700 transition-colors"
        >
          Send reset instructions
        </button>
      </form>

      <Link
        to="/login"
        className="mt-8 flex items-center justify-center gap-2
          text-sm font-semibold text-indigo-600 hover:underline"
      >
        <ArrowLeft size={16} />
        Back to login
      </Link>
    </AuthLayout>
  );
}

export default ForgotPassword;
