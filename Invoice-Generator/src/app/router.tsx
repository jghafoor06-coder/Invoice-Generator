import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import DashboardLayout from "../components/layout/DashboardLayout";

// Auth pages
import LoginPage from "../features/auth/pages/LoginPage";
import RegisterPage from "../features/auth/pages/RegisterPage";
import ForgotPasswordPage from "../features/auth/pages/ForgotPasswordPage";
import ResetPasswordPage from "../features/auth/pages/ResetPasswordPage";

// Feature pages
import DashboardPage from "../features/dashboard/pages/DashboardPage";
import UsersPage from "../features/users/pages/UsersPage";
import InvoicesPage from "../features/invoices/pages/InvoicesPage";
import ReportsPage from "../features/reports/pages/ReportsPage";
import ProfilePage from "../features/profile/pages/ProfilePage";

// Admin Vendors page
import AdminVendorsPage from "../features/vendors/AdminVendorsPage";

// Product Page
import ProductPage from "../features/products/Products";

// Purchase Order Pages
import UserPOPage from "../features/purchaseOrders/UserPoPage";
import AdminPOPage from "../features/purchaseOrders/AdminPoPage";
import { useRole } from "../hooks/useRole";

const PurchaseOrderRoute = () => {
  const { role } = useRole();
  
  // Robust check: try hook first, then fallback to direct localStorage if hook hasn't loaded properly
  const userStr = localStorage.getItem("user");
  let storedRole = null;
  try {
    if (userStr) storedRole = JSON.parse(userStr).role;
  } catch (e) {}
  
  const finalRole = role || storedRole || "user";
  
  return finalRole === "admin" ? <AdminPOPage /> : <UserPOPage />;
};

export default function AppRouter() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

      {/* Protected routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />

        {/* Admin routes */}
        <Route
          path="users"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <UsersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="products"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <ProductPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="vendors"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminVendorsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="invoices"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <InvoicesPage userRole="admin" />
            </ProtectedRoute>
          }
        />
        <Route
          path="reports"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <ReportsPage />
            </ProtectedRoute>
          }
        />

        {/* Purchase Orders - dynamic role-based page */}
        <Route
          path="purchase-orders"
          element={
            <ProtectedRoute allowedRoles={["user", "admin"]}>
              <PurchaseOrderRoute />
            </ProtectedRoute>
          }
        />

        {/* User routes */}
        <Route
          path="my-invoices"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <InvoicesPage userRole="user" />
            </ProtectedRoute>
          }
        />
        <Route
          path="profile"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Redirect root to dashboard */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}