import apiClient from "../lib/axios";

export const productApi = {
  getAllProducts: async () => {
    // You added 'protect' middleware to all routes, so this needs headers too!
    const res = await apiClient.get("/products");
    return res.data.data.products; 
  },

  createProduct: async (data: any) => {
    const res = await apiClient.post("/products", data);
    return res.data.data.product;
  },

  updateProduct: async (id: string, data: any) => {
    const res = await apiClient.patch(`/products/${id}`, data);
    return res.data.data.product;
  },

  deleteProduct: async (id: string) => {
    await apiClient.delete(`/products/${id}`);
    return true;
  },
};