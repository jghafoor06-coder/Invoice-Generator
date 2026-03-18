// src/api/InvoiceApi.ts
import apiClient from "../lib/axios";

export const invoiceApi = {
  // ✅ Works for both Admin and User (backend filters based on JWT role)
  getAllInvoices: async () => {
    const res = await apiClient.get("/invoices");
    return res.data.data.invoices;
  },

  // ❌ REMOVED: This endpoint doesn't exist in your backend
  // getMyInvoices: async () => { ... },

  getInvoice: async (id: string) => {
    const res = await apiClient.get(`/invoices/${id}`);
    return res.data.data.invoice;
  },

  createInvoice: async (data: any) => {
    const res = await apiClient.post("/invoices", data);
    return res.data.data.invoice;
  },

  updateInvoice: async (id: string, data: any) => {
    const res = await apiClient.patch(`/invoices/${id}`, data);
    return res.data.data.invoice;
  },

  deleteInvoice: async (id: string) => {
    const res = await apiClient.delete(`/invoices/${id}`);
    return res.data;
  },

  
};