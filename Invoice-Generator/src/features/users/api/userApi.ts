import apiClient from "../../../lib/axios";
import type { UsersResponse } from "../../../types/User";

export const userApi = {
  getAllUsers: async (): Promise<UsersResponse> => {
    const response = await apiClient.get("/users");
    return response.data;
  },

  deleteUser: async (id: string): Promise<void> => {
    await apiClient.delete(`/users/deleteuser/${id}`);
  },
};
