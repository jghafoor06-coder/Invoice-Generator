import type { Role } from "../types/User";

export const ROLES: Record<Role, string> = {
  admin: "Administrator",
  user: "User",
};

export interface Permission {
  dashboard: boolean;
  manageUsers: boolean;
  deleteUsers: boolean;
  createPurchaseOrders: boolean;
  viewPurchaseOrders: boolean | "own";
  createInvoices: boolean;
  viewInvoices: boolean | "own";
  downloadInvoicePdf: boolean;
  reports: boolean;
}

export const PERMISSIONS: Record<Role, Permission> = {
  admin: {
    dashboard: true,
    manageUsers: true,
    deleteUsers: true,
    createPurchaseOrders: true,
    viewPurchaseOrders: true,
    createInvoices: true,
    viewInvoices: true,
    downloadInvoicePdf: true,
    reports: true,
  },
  user: {
    dashboard: true,
    manageUsers: false,
    deleteUsers: false,
    createPurchaseOrders: false,
    viewPurchaseOrders: "own",
    createInvoices: false,
    viewInvoices: "own",
    downloadInvoicePdf: true,
    reports: false,
  },
};
