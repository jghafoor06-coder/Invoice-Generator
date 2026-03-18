import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { authApi } from "../api/authApi";
import type { User } from "../../../types/User";
import type { LoginFormData, SignupFormData, AdminSignupFormData } from "../schemas/authSchemas";

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (data: LoginFormData) => Promise<void>;
  signup: (data: SignupFormData) => Promise<void>;
  adminSignup: (data: AdminSignupFormData) => Promise<void>;
  logout: () => Promise<void>;
  error: string | null;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");
    if (storedToken && storedUser) {
      try {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }
    }
    setIsLoading(false);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const handleAuthSuccess = useCallback(
    (authToken: string, authUser: User) => {
      setToken(authToken);
      setUser(authUser);
      localStorage.setItem("token", authToken);
      localStorage.setItem("user", JSON.stringify(authUser));
      setError(null);
      navigate("/dashboard");
    },
    [navigate]
  );

  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      handleAuthSuccess(data.token, data.data.user);
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || "Login failed. Please try again.");
    },
  });

  const signupMutation = useMutation({
    mutationFn: authApi.signup,
    onSuccess: (data) => {
      handleAuthSuccess(data.token, data.data.user);
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || "Signup failed. Please try again.");
    },
  });

  const adminSignupMutation = useMutation({
    mutationFn: authApi.adminSignup,
    onSuccess: (data) => {
      handleAuthSuccess(data.token, data.data.user);
    },
    onError: (err: any) => {
      setError(
        err.response?.data?.message || "Admin signup failed. Please try again."
      );
    },
  });

  const login = useCallback(
    async (data: LoginFormData) => {
      await loginMutation.mutateAsync(data);
    },
    [loginMutation]
  );

  const signup = useCallback(
    async (data: SignupFormData) => {
      await signupMutation.mutateAsync(data);
    },
    [signupMutation]
  );

  const adminSignup = useCallback(
    async (data: AdminSignupFormData) => {
      await adminSignupMutation.mutateAsync(data);
    },
    [adminSignupMutation]
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Proceed with local logout even if API call fails
    }
    setUser(null);
    setToken(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  }, [navigate]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        isLoading:
          isLoading ||
          loginMutation.isPending ||
          signupMutation.isPending ||
          adminSignupMutation.isPending,
        login,
        signup,
        adminSignup,
        logout,
        error,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
