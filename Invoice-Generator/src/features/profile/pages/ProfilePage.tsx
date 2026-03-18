import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { User, Lock, CheckCircle } from "lucide-react";
import { useAuth } from "../../auth/hooks/useAuth";
import { authApi } from "../../auth/api/authApi";
import {
  updatePasswordSchema,
  type UpdatePasswordFormData,
} from "../../auth/schemas/authSchemas";
import Card from "../../../components/ui/Card";
import Input from "../../../components/ui/Input";
import Button from "../../../components/ui/Button";
import Badge from "../../../components/ui/Badge";

export default function ProfilePage() {
  const { user } = useAuth();
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UpdatePasswordFormData>({
    resolver: zodResolver(updatePasswordSchema),
  });

  const onSubmit = async (data: UpdatePasswordFormData) => {
    try {
      setIsUpdating(true);
      setPasswordError(null);
      setPasswordSuccess(false);
      await authApi.updatePassword(data);
      setPasswordSuccess(true);
      reset();
      setTimeout(() => setPasswordSuccess(false), 5000);
    } catch (err: any) {
      setPasswordError(
        err.response?.data?.message || "Failed to update password"
      );
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-surface-900">My Profile</h1>
        <p className="text-surface-500 mt-1">
          Manage your account settings and preferences
        </p>
      </div>

      {/* Profile Card */}
      <Card>
        <div className="flex items-start gap-5">
          <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-primary-500/25">
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-1">
              <h2 className="text-xl font-bold text-surface-900">{user?.name}</h2>
              <Badge variant={user?.role === "admin" ? "info" : "default"}>
                {user?.role === "admin" ? "Administrator" : "User"}
              </Badge>
            </div>
            <p className="text-surface-500">{user?.email}</p>
            <div className="flex items-center gap-4 mt-4">
              <div className="flex items-center gap-2 text-sm text-surface-500">
                <User className="h-4 w-4" />
                <span>Member since {user?.createdAt ? new Date(user.createdAt).getFullYear() : "2026"}</span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Account Info */}
      <Card>
        <div className="flex items-center gap-2 mb-6">
          <User className="h-5 w-5 text-surface-400" />
          <h3 className="text-lg font-semibold text-surface-900">Account Information</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-surface-500 mb-1">Full Name</label>
            <p className="text-surface-900 font-medium">{user?.name}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-500 mb-1">Email Address</label>
            <p className="text-surface-900 font-medium">{user?.email}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-500 mb-1">Role</label>
            <p className="text-surface-900 font-medium capitalize">{user?.role}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-500 mb-1">Account ID</label>
            <p className="text-surface-900 font-mono text-sm">{user?._id}</p>
          </div>
        </div>
      </Card>

      {/* Update Password */}
      <Card>
        <div className="flex items-center gap-2 mb-6">
          <Lock className="h-5 w-5 text-surface-400" />
          <h3 className="text-lg font-semibold text-surface-900">Update Password</h3>
        </div>

        {passwordSuccess && (
          <div className="mb-4 p-4 bg-accent-50 border border-accent-200 rounded-xl flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-accent-600" />
            <p className="text-sm text-accent-700">Password updated successfully!</p>
          </div>
        )}

        {passwordError && (
          <div className="mb-4 p-4 bg-danger-50 border border-danger-200 rounded-xl">
            <p className="text-sm text-danger-700">{passwordError}</p>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-md">
          <Input
            label="Current Password"
            type="password"
            placeholder="••••••••"
            error={errors.passwordCurrent?.message}
            {...register("passwordCurrent")}
          />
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
          <Button type="submit" isLoading={isUpdating}>
            Update Password
          </Button>
        </form>
      </Card>
    </div>
  );
}
