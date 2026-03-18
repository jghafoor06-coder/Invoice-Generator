import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FileStack, CheckCircle } from "lucide-react";
import { authApi } from "../api/authApi";
import {
  resetPasswordSchema,
  type ResetPasswordFormData,
} from "../schemas/authSchemas";
import Input from "../../../components/ui/Input";
import Button from "../../../components/ui/Button";

export default function ResetPasswordPage() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
  });

  const onSubmit = async (data: ResetPasswordFormData) => {
    if (!token) return;
    try {
      setIsLoading(true);
      setError(null);
      await authApi.resetPassword(token, data);
      setIsSuccess(true);
      setTimeout(() => navigate("/login"), 3000);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Failed to reset password. The link may have expired."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-12 bg-surface-50">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <div className="h-10 w-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center">
            <FileStack className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold text-surface-900">InvoiceHub</span>
        </div>

        {isSuccess ? (
          <div className="text-center">
            <div className="mx-auto h-16 w-16 bg-accent-100 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="h-8 w-8 text-accent-600" />
            </div>
            <h1 className="text-2xl font-bold text-surface-900 mb-2">
              Password Reset Successful
            </h1>
            <p className="text-surface-500 mb-6">
              Your password has been reset. Redirecting to login...
            </p>
            <Link
              to="/login"
              className="text-sm font-medium text-primary-600 hover:text-primary-700"
            >
              Go to login now
            </Link>
          </div>
        ) : (
          <>
            <div className="text-center mb-8">
              <h1 className="text-2xl font-bold text-surface-900">
                Set new password
              </h1>
              <p className="text-surface-500 mt-2">
                Your new password must be at least 8 characters.
              </p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-danger-50 border border-danger-200 rounded-xl">
                <p className="text-sm text-danger-700">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <Input
                label="New Password"
                type="password"
                placeholder="••••••••"
                error={errors.password?.message}
                {...register("password")}
              />
              <Input
                label="Confirm New Password"
                type="password"
                placeholder="••••••••"
                error={errors.passwordConfirm?.message}
                {...register("passwordConfirm")}
              />
              <Button
                type="submit"
                isLoading={isLoading}
                className="w-full"
                size="lg"
              >
                Reset Password
              </Button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
