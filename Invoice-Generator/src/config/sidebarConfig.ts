import {
  LayoutDashboard,
  Users,
  ShoppingCart,
  FileText,
  BarChart3,
  User,
  Store,
  Package
} from "lucide-react";

export const sidebarItems = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
    roles: ["admin", "user"]
  },

  {
    label: "Users",
    path: "/dashboard/users",
    icon: Users,
    roles: ["admin"]
  },

  {
    label: "Products",
    path: "/dashboard/products",
    icon: Package,
    roles: ["admin"]
  },

  {
    label: "Vendors",
    path: "/dashboard/vendors",
    icon: Store,
    roles: ["admin"]
  },

  {
    label: "Purchase Orders",
    path: "/dashboard/purchase-orders",
    icon: ShoppingCart,
    roles: ["admin", "user"] // both roles can see it
  },

  {
    label: "Invoices",
    path: "/dashboard/invoices",
    icon: FileText,
    roles: ["admin"]
  },

  {
    label: "Reports",
    path: "/dashboard/reports",
    icon: BarChart3,
    roles: ["admin"]
  },

  {
    label: "My Orders",
    path: "/dashboard/my-orders",
    icon: ShoppingCart,
    roles: ["user"]
  },

  {
    label: "My Invoices",
    path: "/dashboard/my-invoices",
    icon: FileText,
    roles: ["user"]
  },

  {
    label: "Profile",
    path: "/dashboard/profile",
    icon: User,
    roles: ["user"]
  }
];