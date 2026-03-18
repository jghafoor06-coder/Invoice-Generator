import apiClient from "../../../lib/axios";
import type { AuthResponse } from "../../../types/User";
import type {
  LoginFormData,
  SignupFormData,
  AdminSignupFormData,
  ForgotPasswordFormData,
  ResetPasswordFormData,
  UpdatePasswordFormData,
} from "../schemas/authSchemas";

export const authApi = {
  login: async (data: LoginFormData): Promise<AuthResponse> => {
    const response = await apiClient.post("/users/login", data);
    return response.data;
  },

  signup: async (data: SignupFormData): Promise<AuthResponse> => {
    const response = await apiClient.post("/users/signup", data);
    return response.data;
  },

  adminSignup: async (data: AdminSignupFormData): Promise<AuthResponse> => {
    const response = await apiClient.post("/users/admin/signup", data);
    return response.data;
  },

  forgotPassword: async (
    data: ForgotPasswordFormData
  ): Promise<{ status: string; message: string }> => {
    const response = await apiClient.post("/users/forgetpassword", data);
    return response.data;
  },

  resetPassword: async (
    token: string,
    data: ResetPasswordFormData
  ): Promise<AuthResponse> => {
    const response = await apiClient.patch(
      `/users/resetpassword/${token}`,
      data
    );
    return response.data;
  },

  updatePassword: async (data: UpdatePasswordFormData): Promise<AuthResponse> => {
    const response = await apiClient.patch("/users/updatepassword", data);
    return response.data;
  },

  logout: async (): Promise<void> => {
    await apiClient.post("/users/logout");
  },
};
