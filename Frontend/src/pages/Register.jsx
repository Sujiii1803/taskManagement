import React from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { User, Mail, Lock, AlertCircle } from "lucide-react";

const Register = () => {
  const { register, error, loading } = useAuth();
  const navigate = useNavigate();
  const {
    register: registerField,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm();

  const passwordVal = watch("password");

  const onSubmit = async (data) => {
    const success = await register(data.name, data.email, data.password);
    if (success) {
      navigate("/");
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">Create your account</h3>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          Join us today to organize tasks seamlessly
        </p>
      </div>

      {error && (
        <div className="flex items-center space-x-2 rounded-xl bg-red-50 p-3 text-xs text-red-600 dark:bg-red-950/20 dark:text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Name Field */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            Full Name
          </label>
          <div className="relative">
            <User className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              placeholder="e.g. John Doe"
              {...registerField("name", { required: "Name is required" })}
              className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 pl-10 pr-4 text-sm outline-none transition focus:border-brand-500 focus:bg-white dark:border-zinc-800 dark:bg-zinc-900/50 dark:focus:border-brand-500 dark:focus:bg-zinc-950"
            />
          </div>
          {errors.name && (
            <p className="text-[10px] text-red-500 font-medium">{errors.name.message}</p>
          )}
        </div>

        {/* Email Field */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            Email Address
          </label>
          <div className="relative">
            <Mail className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="email"
              placeholder="e.g. john@example.com"
              {...registerField("email", {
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

        {/* Password Field */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            Password
          </label>
          <div className="relative">
            <Lock className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="password"
              placeholder="Min 6 characters"
              {...registerField("password", {
                required: "Password is required",
                minLength: {
                  value: 6,
                  message: "Must be at least 6 characters"
                }
              })}
              className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 pl-10 pr-4 text-sm outline-none transition focus:border-brand-500 focus:bg-white dark:border-zinc-800 dark:bg-zinc-900/50 dark:focus:border-brand-500 dark:focus:bg-zinc-950"
            />
          </div>
          {errors.password && (
            <p className="text-[10px] text-red-500 font-medium">{errors.password.message}</p>
          )}
        </div>

        {/* Confirm Password Field */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            Confirm Password
          </label>
          <div className="relative">
            <Lock className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="password"
              placeholder="Re-enter password"
              {...registerField("confirmPassword", {
                required: "Please confirm your password",
                validate: (value) => value === passwordVal || "Passwords do not match"
              })}
              className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 pl-10 pr-4 text-sm outline-none transition focus:border-brand-500 focus:bg-white dark:border-zinc-800 dark:bg-zinc-900/50 dark:focus:border-brand-500 dark:focus:bg-zinc-950"
            />
          </div>
          {errors.confirmPassword && (
            <p className="text-[10px] text-red-500 font-medium">{errors.confirmPassword.message}</p>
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
            "Create Account"
          )}
        </button>
      </form>

      <div className="text-center text-xs text-zinc-500 dark:text-zinc-400">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400">
          Sign In
        </Link>
      </div>
    </div>
  );
};

export default Register;
