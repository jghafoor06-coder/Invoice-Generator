import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FileStack, Shield } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import {
  signupSchema,
  adminSignupSchema,
  type SignupFormData,
  type AdminSignupFormData,
} from "../schemas/authSchemas";
import Input from "../../../components/ui/Input";
import Button from "../../../components/ui/Button";

export default function RegisterPage() {
  const { signup, adminSignup, isLoading, error, clearError } = useAuth();
  const [isAdminSignup, setIsAdminSignup] = useState(false);

  const userForm = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
  });

  const adminForm = useForm<AdminSignupFormData>({
    resolver: zodResolver(adminSignupSchema),
  });

  const onUserSubmit = async (data: SignupFormData) => {
    clearError();
    await signup(data);
  };

  const onAdminSubmit = async (data: AdminSignupFormData) => {
    clearError();
    await adminSignup(data);
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-accent-600 via-accent-700 to-accent-900 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-32 -left-10 w-72 h-72 bg-accent-500/20 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent-400/10 rounded-full blur-3xl" />
        </div>
        <div className="relative flex flex-col justify-center px-16 text-white">
          <div className="flex items-center gap-3 mb-8">
            <div className="h-12 w-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
              <FileStack className="h-7 w-7 text-white" />
            </div>
            <span className="text-2xl font-bold">InvoiceHub</span>
          </div>
          <h2 className="text-4xl font-bold leading-tight mb-4">
            Start Managing
            <br />
            <span className="text-accent-200">Your Business Today</span>
          </h2>
          <p className="text-accent-200 text-lg max-w-md">
            Join thousands of businesses that trust InvoiceHub for their
            invoicing and purchase order management.
          </p>
        </div>
      </div>

      {/* Right panel - Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-surface-50">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center justify-center gap-2.5 mb-8">
            <div className="h-10 w-10 bg-gradient-to-br from-accent-500 to-accent-700 rounded-xl flex items-center justify-center">
              <FileStack className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold text-surface-900">InvoiceHub</span>
          </div>

          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-surface-900">Create your account</h1>
            <p className="text-surface-500 mt-2">
              Get started with InvoiceHub today
            </p>
          </div>

          {/* Toggle */}
          <div className="flex bg-surface-100 rounded-xl p-1 mb-6">
            <button
              type="button"
              className={`flex-1 py-2.5 text-sm font-medium rounded-lg transition-all cursor-pointer ${
                !isAdminSignup
                  ? "bg-white text-surface-900 shadow-sm"
                  : "text-surface-500 hover:text-surface-700"
              }`}
              onClick={() => {
                setIsAdminSignup(false);
                clearError();
              }}
            >
              User Signup
            </button>
            <button
              type="button"
              className={`flex-1 py-2.5 text-sm font-medium rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                isAdminSignup
                  ? "bg-white text-surface-900 shadow-sm"
                  : "text-surface-500 hover:text-surface-700"
              }`}
              onClick={() => {
                setIsAdminSignup(true);
                clearError();
              }}
            >
              <Shield className="h-4 w-4" />
              Admin Signup
            </button>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-danger-50 border border-danger-200 rounded-xl">
              <p className="text-sm text-danger-700">{error}</p>
            </div>
          )}

          {!isAdminSignup ? (
            <form onSubmit={userForm.handleSubmit(onUserSubmit)} className="space-y-4">
              <Input
                label="Full Name"
                placeholder="John Doe"
                error={userForm.formState.errors.name?.message}
                {...userForm.register("name")}
              />
              <Input
                label="Email Address"
                type="email"
                placeholder="you@example.com"
                error={userForm.formState.errors.email?.message}
                {...userForm.register("email")}
              />
              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                error={userForm.formState.errors.password?.message}
                {...userForm.register("password")}
              />
              <Input
                label="Confirm Password"
                type="password"
                placeholder="••••••••"
                error={userForm.formState.errors.passwordConfirm?.message}
                {...userForm.register("passwordConfirm")}
              />
              <Button type="submit" isLoading={isLoading} className="w-full" size="lg">
                Create Account
              </Button>
            </form>
          ) : (
            <form onSubmit={adminForm.handleSubmit(onAdminSubmit)} className="space-y-4">
              <Input
                label="Full Name"
                placeholder="John Doe"
                error={adminForm.formState.errors.name?.message}
                {...adminForm.register("name")}
              />
              <Input
                label="Email Address"
                type="email"
                placeholder="admin@example.com"
                error={adminForm.formState.errors.email?.message}
                {...adminForm.register("email")}
              />
              <Input
                label="Admin Secret Key"
                type="password"
                placeholder="Enter admin secret key"
                error={adminForm.formState.errors.secretKey?.message}
                {...adminForm.register("secretKey")}
              />
              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                error={adminForm.formState.errors.password?.message}
                {...adminForm.register("password")}
              />
              <Input
                label="Confirm Password"
                type="password"
                placeholder="••••••••"
                error={adminForm.formState.errors.passwordConfirm?.message}
                {...adminForm.register("passwordConfirm")}
              />
              <Button type="submit" isLoading={isLoading} className="w-full" size="lg">
                Create Admin Account
              </Button>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-surface-500">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-primary-600 hover:text-primary-700 transition-colors"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
