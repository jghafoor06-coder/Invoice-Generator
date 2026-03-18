import React, { useState, useCallback, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2, Edit, PlusCircle, AlertCircle, RefreshCw, Eye, User, ShoppingCart } from "lucide-react";
import { invoiceApi } from "../../../api/InvoiceApi";
import { poApi } from "../../../api/PoApi";
import Card from "../../../components/ui/Card";
import Table from "../../../components/ui/Table";
import Button from "../../../components/ui/Button";
import Modal from "../../../components/ui/Modal";
import { formatDate } from "../../../utils/formatDate";
import toast from "react-hot-toast";

// Types
interface PurchaseOrder {
  _id: string;
  name?: string;
}

interface Vendor {
  name: string;
  email?: string;
}

type InvoiceStatus = "unpaid" | "paid" | "cancelled" | "pending" | "approved";

interface InvoiceItem {
  product: {
    _id: string;
    name: string;
  };
  quantity: number;
  price: number;
  total: number;
}

interface Invoice {
  _id: string;
  purchaseOrder: PurchaseOrder;
  vendor: Vendor;
  items: InvoiceItem[];
  subtotal: number;
  taxType: "percentage" | "fixed";
  taxValue: number;
  discountType: "percentage" | "fixed";
  discountValue: number;
  totalAmount: number;
  billingAddress: string;
  shippingAddress: string;
  status: InvoiceStatus;
  createdAt: string;
  updatedAt?: string;
}

// Response interface is no longer needed since we return Invoice[] directly

interface InvoicesPageProps {
  userRole: "admin" | "user" | string;
}

interface CreateInvoiceData {
  purchaseOrderId: string;
  taxType: "percentage" | "fixed";
  taxValue: number;
  discountType: "percentage" | "fixed";
  discountValue: number;
}

// Status badge component
const StatusBadge = ({ status }: { status: InvoiceStatus }) => {
  const styles: Record<InvoiceStatus, string> = {
    unpaid: "bg-yellow-100 text-yellow-800 border-yellow-200",
    paid: "bg-green-100 text-green-800 border-green-200",
    cancelled: "bg-red-100 text-red-800 border-red-200",
    pending: "bg-blue-100 text-blue-800 border-blue-200",
    approved: "bg-purple-100 text-purple-800 border-purple-200",
  };

  return (
    <span
      className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status] || styles.pending}`}
    >
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};

// Create invoice modal component
const CreateInvoiceModal = ({
  isOpen,
  onClose,
  onSubmit,
  isPending,
  initialPoId,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateInvoiceData) => void;
  isPending: boolean;
  initialPoId?: string;
}) => {
  const [formData, setFormData] = useState<CreateInvoiceData>({
    purchaseOrderId: initialPoId || "",
    taxType: "percentage",
    taxValue: 0,
    discountType: "percentage",
    discountValue: 0,
  });

  const [approvedPOs, setApprovedPOs] = useState<any[]>([]);
  const [loadingPOs, setLoadingPOs] = useState(false);

  // Fetch approved POs for dropdown
  useEffect(() => {
    if (isOpen) {
      setLoadingPOs(true);
      poApi.getAllPOs()
        .then(pos => {
          setApprovedPOs(pos.filter((po: any) => po.status === 'approved'));
        })
        .catch(err => console.error("Error fetching POs:", err))
        .finally(() => setLoadingPOs(false));
    }
  }, [isOpen]);

  // Update purchaseOrderId when initialPoId changes
  useEffect(() => {
    if (initialPoId) {
      setFormData(prev => ({ ...prev, purchaseOrderId: initialPoId }));
    }
  }, [initialPoId]);
  const [errors, setErrors] = useState<Partial<Record<keyof CreateInvoiceData, string>>>({});

  const validate = (): boolean => {
    const newErrors: typeof errors = {};
    if (!formData.purchaseOrderId.trim()) {
      newErrors.purchaseOrderId = "PO ID is required";
    } else if (!/^[0-9a-fA-F]{24}$/.test(formData.purchaseOrderId.trim())) {
      newErrors.purchaseOrderId = "PO ID must be a 24-character hex string";
    }
    if (formData.taxValue < 0) {
      newErrors.taxValue = "Tax value cannot be negative";
    }
    if (formData.discountValue < 0) {
      newErrors.discountValue = "Discount value cannot be negative";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(formData);
    }
  };

  // Reset form when modal closes
  const handleClose = () => {
    setFormData({
      purchaseOrderId: initialPoId || "",
      taxType: "percentage",
      taxValue: 0,
      discountType: "percentage",
      discountValue: 0,
    });
    setErrors({});
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Create New Invoice" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Select Approved Purchase Order <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <select
              value={formData.purchaseOrderId}
              onChange={(e) => setFormData((prev) => ({ ...prev, purchaseOrderId: e.target.value }))}
              className={`w-full border px-3 py-2 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none appearance-none bg-white ${
                errors.purchaseOrderId ? "border-red-500" : "border-gray-300"
              }`}
              disabled={loadingPOs}
            >
              <option value="">{loadingPOs ? "Loading orders..." : "Select an approved PO"}</option>
              {approvedPOs.map(po => (
                <option key={po._id} value={po._id}>
                  #{po._id.slice(-8)} - {po.vendor?.name || 'Unknown'} (${po.totalAmount?.toLocaleString() || '0'})
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
              <RefreshCw className={`h-4 w-4 ${loadingPOs ? 'animate-spin' : ''}`} />
            </div>
          </div>
          {errors.purchaseOrderId && (
            <p className="text-red-500 text-sm mt-1">{errors.purchaseOrderId}</p>
          )}
          {approvedPOs.length === 0 && !loadingPOs && (
            <p className="text-amber-600 text-xs mt-1 flex items-center gap-1">
              <AlertCircle className="h-3 w-3" />
              No approved purchase orders found to invoice.
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Discount Type
            </label>
            <select
              value={formData.discountType}
              onChange={(e) => setFormData((prev) => ({ ...prev, discountType: e.target.value as "percentage" | "fixed" }))}
              className="w-full border border-gray-300 px-3 py-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="percentage">Percentage (%)</option>
              <option value="fixed">Fixed Amount ($)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Discount Value
            </label>
            <input
              type="number"
              min="0"
              value={formData.discountValue}
              onChange={(e) => setFormData((prev) => ({ ...prev, discountValue: parseFloat(e.target.value) || 0 }))}
              className="w-full border border-gray-300 px-3 py-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tax Type
            </label>
            <select
              value={formData.taxType}
              onChange={(e) => setFormData((prev) => ({ ...prev, taxType: e.target.value as "percentage" | "fixed" }))}
              className="w-full border border-gray-300 px-3 py-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="percentage">Percentage (%)</option>
              <option value="fixed">Fixed Amount ($)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tax Value
            </label>
            <input
              type="number"
              min="0"
              value={formData.taxValue}
              onChange={(e) => setFormData((prev) => ({ ...prev, taxValue: parseFloat(e.target.value) || 0 }))}
              className="w-full border border-gray-300 px-3 py-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={isPending}>
            Create Invoice
          </Button>
        </div>
      </form>
    </Modal>
  );
};

// Empty state component
const EmptyState = ({ isAdmin, onCreate }: { isAdmin: boolean; onCreate?: () => void }) => (
  <div className="text-center py-12">
    <div className="bg-gray-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
      <AlertCircle className="h-8 w-8 text-gray-400" />
    </div>
    <p className="text-gray-900 text-lg font-medium">No invoices found</p>
    <p className="text-gray-500 text-sm mt-2 max-w-sm mx-auto">
      {isAdmin 
        ? "There are no invoices in the system yet. Create one from an approved Purchase Order."
        : "You don't have any invoices yet. Invoices are generated by administrators after your Purchase Orders are approved."}
    </p>
    {isAdmin && onCreate && (
      <Button onClick={onCreate} className="mt-4">
        <PlusCircle className="h-4 w-4 mr-2" />
        Create Invoice
      </Button>
    )}
  </div>
);

// Main component
export default function InvoicesPage({ userRole }: InvoicesPageProps) {
  const queryClient = useQueryClient();
  const isAdmin = userRole === "admin";

  // State
  const [deleteTarget, setDeleteTarget] = useState<Invoice | null>(null);
  const [editTarget, setEditTarget] = useState<Invoice | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [searchParams] = useSearchParams();

  // Handle PO ID from query param
  useEffect(() => {
    const poId = searchParams.get("poId");
    if (poId && isAdmin) {
      setIsCreateModalOpen(true);
    }
  }, [searchParams, isAdmin]);

  // Queries - FIXED: Only use getAllInvoices (backend handles role-based filtering)
  const {
    data,
    isLoading,
    error,
    isError,
    refetch,
  } = useQuery<Invoice[], Error>({
    queryKey: ["invoices", userRole],
    queryFn: async () => {
      const data = await invoiceApi.getAllInvoices();
      console.log("Raw Invoices Data from API:", data);
      
      // Super defensive: handle array direct, or nested in data.invoices, or data.data.invoices
      if (Array.isArray(data)) return data;
      if (data?.data?.invoices && Array.isArray(data.data.invoices)) return data.data.invoices;
      if (data?.invoices && Array.isArray(data.invoices)) return data.invoices;
      
      return [];
    },
    staleTime: 30000,
    refetchOnWindowFocus: false,
    retry: (failureCount, error: any) => {
      // Don't retry on 403 (forbidden) or 401 (unauthorized)
      if (error?.response?.status === 403 || error?.response?.status === 401) {
        return false;
      }
      return failureCount < 3;
    },
  });

  // Mutations
  const deleteMutation = useMutation({
    mutationFn: (id: string) => invoiceApi.deleteInvoice(id),
    onSuccess: () => {
      toast.success("Invoice deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      setDeleteTarget(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to delete invoice");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: InvoiceStatus }) => 
      invoiceApi.updateInvoice(id, { status }),
    onSuccess: () => {
      toast.success("Invoice status updated");
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      setEditTarget(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to update invoice");
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateInvoiceData) => invoiceApi.createInvoice(data),
    onSuccess: () => {
      toast.success("Invoice created successfully! It will appear once approved.");
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      setIsCreateModalOpen(false);
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || "Failed to create invoice";
      toast.error(message);
    },
  });

  // Handlers
  const handleCreateInvoice = useCallback((formData: CreateInvoiceData) => {
    createMutation.mutate(formData);
  }, [createMutation]);

  const handleUpdateStatus = useCallback(() => {
    if (editTarget) {
      updateMutation.mutate({ id: editTarget._id, status: editTarget.status });
    }
  }, [editTarget, updateMutation]);

  const handleDelete = useCallback(() => {
    if (deleteTarget) {
      deleteMutation.mutate(deleteTarget._id);
    }
  }, [deleteTarget, deleteMutation]);

  // Derived data with extra safety
  const invoices = Array.isArray(data) ? data : [];
  const poIdFilter = searchParams.get("poId");
  const [useFilter, setUseFilter] = useState(true);

  const displayedInvoices = useMemo(() => {
    if (!poIdFilter || !useFilter) return invoices;
    return invoices.filter((inv: Invoice) => 
      (typeof inv.purchaseOrder === 'string' ? inv.purchaseOrder === poIdFilter : inv.purchaseOrder?._id === poIdFilter)
    );
  }, [invoices, poIdFilter, useFilter]);

  // Stats calculations
  const stats = useMemo(() => ({
    total: displayedInvoices.length,
    paid: displayedInvoices.filter((i: Invoice) => i.status === "paid").length,
    unpaid: displayedInvoices.filter((i: Invoice) => i.status === "unpaid").length,
    cancelled: displayedInvoices.filter((i: Invoice) => i.status === "cancelled").length,
  }), [displayedInvoices]);

  // Table columns configuration
  const columns = [
    {
      key: "poId",
      header: "PO ID",
      render: (inv: Invoice) => (
        <span className="font-mono text-sm text-gray-900">
          {inv.purchaseOrder?._id || "N/A"}
        </span>
      ),
    },
    {
      key: "vendor",
      header: "Vendor",
      render: (inv: Invoice) => (
        <span className="text-gray-900 font-medium">
          {inv.vendor?.name || "N/A"}
        </span>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      render: (inv: Invoice) => (
        <div className="flex flex-col">
          <span className="font-semibold text-gray-900">
            ${(inv.totalAmount ?? 0).toLocaleString("en-US", { 
              minimumFractionDigits: 2, 
              maximumFractionDigits: 2 
            })}
          </span>
          <span className="text-[10px] text-gray-400">
            {(inv.taxValue ?? 0) > 0 && `Tax: ${inv.taxType === 'percentage' ? inv.taxValue + '%' : '$' + (inv.taxValue ?? 0)}`}
            {(inv.taxValue ?? 0) > 0 && (inv.discountValue ?? 0) > 0 && ' | '}
            {(inv.discountValue ?? 0) > 0 && `Disc: ${inv.discountType === 'percentage' ? inv.discountValue + '%' : '$' + (inv.discountValue ?? 0)}`}
          </span>
        </div>
      ),
    },
    {
      key: "billing",
      header: "Billing",
      render: (inv: Invoice) => (
        <span className="text-xs text-gray-500 truncate max-w-[120px] block" title={inv.billingAddress}>
          {inv.billingAddress || "N/A"}
        </span>
      ),
    },
    {
      key: "shipping",
      header: "Shipping",
      render: (inv: Invoice) => (
        <span className="text-xs text-gray-500 truncate max-w-[120px] block" title={inv.shippingAddress}>
          {inv.shippingAddress || "N/A"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (inv: Invoice) => <StatusBadge status={inv.status} />,
    },
    {
      key: "createdAt",
      header: "Created At",
      render: (inv: Invoice) => (
        <span className="text-gray-600 text-sm">
          {formatDate(inv.createdAt)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (inv: Invoice) =>
        isAdmin ? (
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setSelectedInvoice(inv)}
              title="View Details"
              className="hover:bg-gray-50"
            >
              <Eye className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setEditTarget(inv)}
              title="Edit status"
              className="hover:bg-blue-50"
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="danger"
              onClick={() => setDeleteTarget(inv)}
              title="Delete invoice"
              className="hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setSelectedInvoice(inv)}
              title="View Details"
              className="hover:bg-gray-50"
            >
              <Eye className="h-4 w-4" />
            </Button>
          </div>
        ),
    },
  ];

  // Error state
  if (isError) {
    const err = error as any;
    const isAuthError = err?.response?.status === 401 || err?.response?.status === 403;
    
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <div className={`border rounded-lg p-6 ${isAuthError ? "bg-orange-50 border-orange-200" : "bg-red-50 border-red-200"}`}>
          <div className="flex items-center gap-3 mb-3">
            <AlertCircle className={`h-6 w-6 ${isAuthError ? "text-orange-600" : "text-red-600"}`} />
            <h2 className={`text-lg font-semibold ${isAuthError ? "text-orange-800" : "text-red-800"}`}>
              {isAuthError ? "Access Denied" : "Failed to load invoices"}
            </h2>
          </div>
          <p className={`${isAuthError ? "text-orange-700" : "text-red-700"} mb-4`}>
            {isAuthError 
              ? "You don't have permission to view invoices. Please contact your administrator."
              : error.message}
          </p>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => refetch()}
              className="flex items-center gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Retry
            </Button>
            {isAdmin && (
              <Button onClick={() => setIsCreateModalOpen(true)}>
                Create Invoice Anyway
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">
              {isAdmin ? "All Invoices" : "My Invoices"}
            </h1>
            {poIdFilter && useFilter && (
              <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs font-medium flex items-center gap-1">
                Filtered by PO
                <button 
                  onClick={() => setUseFilter(false)}
                  className="hover:text-blue-900 ml-1"
                  title="Clear filter"
                >
                  ✕
                </button>
              </span>
            )}
          </div>
          <p className="text-gray-600 mt-1 text-sm">
            {isAdmin 
              ? "All system invoices and administrative actions" 
              : "View your invoices and request new ones (requires approved PO)"}
          </p>
        </div>
        {isAdmin && (
          <Button onClick={() => setIsCreateModalOpen(true)} className="flex items-center gap-2">
            <PlusCircle className="h-4 w-4" />
            Create Invoice
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="bg-white border-l-4 border-l-blue-500 shadow-sm">
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Total</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{stats.total}</p>
        </Card>
        <Card className="bg-white border-l-4 border-l-green-500 shadow-sm">
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Paid</p>
          <p className="text-2xl font-bold text-green-600 mt-1">{stats.paid}</p>
        </Card>
        <Card className="bg-white border-l-4 border-l-yellow-500 shadow-sm">
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Unpaid</p>
          <p className="text-2xl font-bold text-yellow-600 mt-1">{stats.unpaid}</p>
        </Card>
        <Card className="bg-white border-l-4 border-l-red-500 shadow-sm">
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Cancelled</p>
          <p className="text-2xl font-bold text-red-600 mt-1">{stats.cancelled}</p>
        </Card>
      </div>

      {/* Invoices Table */}
      <Card padding="none" className="overflow-hidden shadow-sm border border-gray-200">
        <div className="overflow-x-auto">
          {displayedInvoices.length === 0 && !isLoading ? (
            <EmptyState isAdmin={isAdmin} onCreate={() => setIsCreateModalOpen(true)} />
          ) : (
            <Table
              columns={columns}
              data={displayedInvoices}
              keyExtractor={(inv) => inv._id}
              isLoading={isLoading}
              emptyMessage="No invoices found."
            />
          )}
        </div>
      </Card>

      {/* Create Invoice Modal */}
      <CreateInvoiceModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateInvoice}
        isPending={createMutation.isPending}
        initialPoId={searchParams.get("poId") || ""}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Confirm Deletion"
        size="sm"
      >
        <div className="space-y-4">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800 font-medium">
              Delete this invoice permanently?
            </p>
            <div className="mt-3 space-y-1 text-sm text-red-700">
              <p>
                <span className="font-medium">PO ID:</span> {deleteTarget?.purchaseOrder?._id || "N/A"}
              </p>
              <p>
                <span className="font-medium">Amount:</span> ${deleteTarget?.totalAmount.toFixed(2)}
              </p>
              <p>
                <span className="font-medium">Status:</span>{" "}
                {deleteTarget?.status && (
                  <StatusBadge status={deleteTarget.status} />
                )}
              </p>
            </div>
          </div>
          
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              isLoading={deleteMutation.isPending}
              onClick={handleDelete}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>

      {/* Update Status Modal */}
      <Modal
        isOpen={!!editTarget}
        onClose={() => setEditTarget(null)}
        title="Update Invoice Status"
        size="sm"
      >
        <div className="space-y-4">
          <div className="bg-gray-50 rounded-lg p-3 mb-4">
            <p className="text-sm text-gray-600">
              Invoice: <span className="font-medium font-mono">{editTarget?.purchaseOrder?._id}</span>
            </p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-sm text-gray-600">Current:</span>
              {editTarget?.status && <StatusBadge status={editTarget.status} />}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select New Status
            </label>
            <select
              value={editTarget?.status || "unpaid"}
              onChange={(e) =>
                setEditTarget((prev) =>
                  prev ? { ...prev, status: e.target.value as InvoiceStatus } : null
                )
              }
              className="w-full border border-gray-300 px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            >
              <option value="unpaid">Unpaid</option>
              <option value="paid">Paid</option>
              <option value="cancelled">Cancelled</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setEditTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              isLoading={updateMutation.isPending}
              onClick={handleUpdateStatus}
            >
              Update Status
            </Button>
          </div>
        </div>
      </Modal>

      {/* Invoice Detail Modal */}
      <Modal
        isOpen={!!selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
        title="Invoice Details"
        size="lg"
      >
        {selectedInvoice && (
          <div className="space-y-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs text-gray-400 uppercase font-black tracking-widest mb-1">Status</p>
                <StatusBadge status={selectedInvoice.status} />
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-400 uppercase font-black tracking-widest mb-1">Invoice ID</p>
                <p className="font-mono text-sm text-gray-600">{selectedInvoice._id}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <User className="h-4 w-4 text-gray-400" />
                  Vendor Information
                </h4>
                <p className="font-semibold">{selectedInvoice.vendor?.name}</p>
                <p className="text-sm text-gray-600">{selectedInvoice.vendor?.email}</p>
              </div>

              <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-100">
                <h4 className="font-bold text-blue-900 mb-3 flex items-center gap-2">
                  <ShoppingCart className="h-4 w-4 text-blue-400" />
                  Related PO
                </h4>
                <p className="font-mono text-sm text-blue-700">#{selectedInvoice.purchaseOrder?._id}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-100">
                <h4 className="font-bold text-emerald-900 mb-2 text-sm uppercase tracking-wider">Billing Address</h4>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{selectedInvoice.billingAddress || "N/A"}</p>
              </div>
              <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-100">
                <h4 className="font-bold text-indigo-900 mb-2 text-sm uppercase tracking-wider">Shipping Address</h4>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{selectedInvoice.shippingAddress || "N/A"}</p>
              </div>
            </div>

            <div className="border rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left font-bold text-gray-600">Product</th>
                    <th className="px-4 py-3 text-right font-bold text-gray-600">Qty</th>
                    <th className="px-4 py-3 text-right font-bold text-gray-600">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {selectedInvoice.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-3 font-medium">{item.product?.name || "Product"}</td>
                      <td className="px-4 py-3 text-right">{item.quantity}</td>
                      <td className="px-4 py-3 text-right font-semibold">${item.total.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-50/50 text-gray-700">
                  <tr>
                    <td colSpan={2} className="px-4 py-2 text-right font-medium">Subtotal</td>
                    <td className="px-4 py-2 text-right font-semibold">${selectedInvoice.subtotal.toFixed(2)}</td>
                  </tr>
                  {selectedInvoice.discountValue > 0 && (
                    <tr>
                      <td colSpan={2} className="px-4 py-2 text-right font-medium text-emerald-600">
                        Discount ({selectedInvoice.discountType === 'percentage' ? `${selectedInvoice.discountValue}%` : `$${selectedInvoice.discountValue.toFixed(2)}`})
                      </td>
                      <td className="px-4 py-2 text-right font-semibold text-emerald-600">
                        -${(selectedInvoice.discountType === 'percentage' ? (selectedInvoice.subtotal * selectedInvoice.discountValue / 100) : selectedInvoice.discountValue).toFixed(2)}
                      </td>
                    </tr>
                  )}
                  {selectedInvoice.taxValue > 0 && (
                    <tr>
                      <td colSpan={2} className="px-4 py-2 text-right font-medium">
                        Tax ({selectedInvoice.taxType === 'percentage' ? `${selectedInvoice.taxValue}%` : `$${selectedInvoice.taxValue.toFixed(2)}`})
                      </td>
                      <td className="px-4 py-2 text-right font-semibold">
                        +${(selectedInvoice.totalAmount - (selectedInvoice.subtotal - (selectedInvoice.discountType === 'percentage' ? (selectedInvoice.subtotal * selectedInvoice.discountValue / 100) : selectedInvoice.discountValue))).toFixed(2)}
                      </td>
                    </tr>
                  )}
                  <tr className="border-t-2 border-gray-200">
                    <td colSpan={2} className="px-4 py-3 text-right font-bold text-gray-900 uppercase tracking-wider">Total Amount</td>
                    <td className="px-4 py-3 text-right font-black text-xl text-blue-600">${selectedInvoice.totalAmount.toFixed(2)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
            
            <div className="flex justify-end pt-2">
              <Button onClick={() => setSelectedInvoice(null)}>Close</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}