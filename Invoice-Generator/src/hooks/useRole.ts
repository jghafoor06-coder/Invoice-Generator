import { useAuth } from "../features/auth/hooks/useAuth";
import { PERMISSIONS, type Permission } from "../config/roles";
import type { Role } from "../types/User";

export function useRole() {
  const { user } = useAuth();
  const role: Role = user?.role || "user";
  const permissions: Permission = PERMISSIONS[role];

  const hasPermission = (key: keyof Permission): boolean => {
    const perm = permissions[key];
    return perm === true || perm === "own";
  };

  const isAdmin = role === "admin";
  const isUser = role === "user";

  return {
    role,
    permissions,
    hasPermission,
    isAdmin,
    isUser,
  };
}
