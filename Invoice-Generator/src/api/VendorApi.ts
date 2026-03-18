import apiClient from "../lib/axios";

export interface VendorFormData {
  name: string;
  email: string;
  phone: string;
  address: string;
  companyName: string;
  status?: "active" | "inactive";
}

export const vendorApi = {
  getAllVendors: async () => {
    const response = await apiClient.get("/vendors");
    // Extract the vendors array from the response
    const vendors = response.data?.data?.vendors;
    if (!Array.isArray(vendors)) {
      throw new Error("Invalid response: expected array");
    }
    return vendors;
  },

  createVendor: async (vendorData: any) => {
    const response = await apiClient.post("/vendors", vendorData);
    return response.data?.data?.vendor; 
  },

  updateVendor: async (id: string, data: VendorFormData) => {
    const response = await apiClient.patch(`/vendors/${id}`, data);
    return response.data?.data?.vendor;
  },

  deleteVendor: async (id: string) => {
    const response = await apiClient.delete(`/vendors/${id}`);
    return response.data;
  },
};