import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Mail, ArrowLeft, CheckCircle2 } from "lucide-react";

const ForgotPassword = () => {
  const { forgotPassword, loading } = useAuth();
  const [success, setSuccess] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm();

  const onSubmit = async (data) => {
    const ok = await forgotPassword(data.email);
    if (ok) {
      setSuccess(true);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">Reset Password</h3>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          We'll send you a link to reset your account credentials
        </p>
      </div>

      {success ? (
        <div className="space-y-4 text-center py-4">
          <div className="flex justify-center">
            <CheckCircle2 className="h-12 w-12 text-emerald-500" />
          </div>
          <p className="text-sm font-medium text-zinc-900 dark:text-white">
            Reset Link Dispatched
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 px-4">
            We've sent a simulated email containing a secure link to reset your password. Please check your inbox.
          </p>
          <Link
            to="/login"
            className="inline-flex items-center space-x-2 text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400 mt-4"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Return to Login</span>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Email input */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="email"
                placeholder="e.g. john@example.com"
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: "Invalid email address"
                  }
                })}
                className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 pl-10 pr-4 text-sm outline-none transition focus:border-brand-500 focus:bg-white dark:border-zinc-800 dark:bg-zinc-900/50 dark:focus:border-brand-500 dark:focus:bg-zinc-950"
              />
            </div>
            {errors.email && (
              <p className="text-[10px] text-red-500 font-medium">{errors.email.message}</p>
            )}
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={loading}
            className="flex h-10 w-full items-center justify-center rounded-xl bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:bg-brand-400 shadow-md shadow-brand-500/10"
          >
            {loading ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
            ) : (
              "Send Reset Link"
            )}
          </button>

          <div className="text-center mt-4">
            <Link
              to="/login"
              className="inline-flex items-center space-x-2 text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Login</span>
            </Link>
          </div>
        </form>
      )}
    </div>
  );
};

export default ForgotPassword;
