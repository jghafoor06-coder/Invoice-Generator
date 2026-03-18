import apiClient from "../lib/axios";

export const poApi = {
  // Get all POs
  getAllPOs: async () => {
    const res = await apiClient.get("/purchase-orders");
    return res.data.data.POs;
  },

  // Get single PO
  getPO: async (id: string) => {
    const res = await apiClient.get(`/purchase-orders/${id}`);
    return res.data.data.po;
  },

  // Create PO
  createPO: async (data: any) => {
    const res = await apiClient.post("/purchase-orders", data);
    return res.data.data.po;
  },

  // Update PO status (Admin)
  updatePOStatus: async (id: string, status: "approved" | "rejected") => {
    const res = await apiClient.patch(`/purchase-orders/${id}`, { status });
    return res.data.data.po;
  },

  // Delete PO (Admin)
  deletePO: async (id: string) => {
    const res = await apiClient.delete(`/purchase-orders/${id}`);
    return res.data;
  },
};