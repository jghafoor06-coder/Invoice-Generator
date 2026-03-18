import apiClient from "../lib/axios";

export const statsApi = {
  getStats: async () => {
    const response = await apiClient.get("/stats");
    return response.data?.data;
  },
};
