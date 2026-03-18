// src/features/invoices/components/InvoiceApprovalWorkflow.tsx
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  Eye,
  FileText,
  User,
  DollarSign,
  Calendar
} from "lucide-react";
import { invoiceApi } from "../../../api/InvoiceApi";
import { formatDate } from "../../../utils/formatDate";
import toast from "react-hot-toast";

interface Invoice {
  _id: string;
  invoiceNumber?: string;
  purchaseOrder: {
    _id: string;
    poNumber?: string;
    status: string;
  };
  vendor: {
    name: string;
    email?: string;
  };
  createdBy: {
    name: string;
    email: string;
  };
  totalAmount: number;
  status: "pending" | "approved" | "rejected" | "paid" | "unpaid";
  description?: string;
  createdAt: string;
  items?: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
  }>;
}

// Status configuration
const statusConfig = {
  pending: { 
    color: "bg-yellow-100 text-yellow-800 border-yellow-200", 
    icon: Clock,
    label: "Pending Review"
  },
  approved: { 
    color: "bg-blue-100 text-blue-800 border-blue-200", 
    icon: CheckCircle,
    label: "Approved"
  },
  paid: { 
    color: "bg-green-100 text-green-800 border-green-200", 
    icon: DollarSign,
    label: "Paid"
  },
  rejected: { 
    color: "bg-red-100 text-red-800 border-red-200", 
    icon: XCircle,
    label: "Rejected"
  },
  unpaid: { 
    color: "bg-gray-100 text-gray-800 border-gray-200", 
    icon: FileText,
    label: "Unpaid"
  },
};

export default function InvoiceApprovalWorkflow() {
  const queryClient = useQueryClient();
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  // Fetch all invoices
  const { data, isLoading } = useQuery({
    queryKey: ["invoices", "admin"],
    queryFn: invoiceApi.getAllInvoices,
  });

  // Update status mutation
  const updateMutation = useMutation({
    mutationFn: ({ 
      id, 
      status, 
      reason 
    }: { 
      id: string; 
      status: string; 
      reason?: string 
    }) => invoiceApi.updateInvoice(id, { status, rejectionReason: reason }),
    onSuccess: (_, variables) => {
      const action = variables.status === "approved" ? "approved" : 
                    variables.status === "rejected" ? "rejected" : "updated";
      toast.success(`Invoice ${action} successfully`);
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      setSelectedInvoice(null);
      setRejectionReason("");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to update invoice");
    },
  });

  const handleApprove = (invoice: Invoice) => {
    if (window.confirm(`Approve invoice for $${invoice.totalAmount}?`)) {
      updateMutation.mutate({ id: invoice._id, status: "approved" });
    }
  };

  const handleReject = (invoice: Invoice) => {
    if (!rejectionReason.trim()) {
      toast.error("Please provide a reason for rejection");
      return;
    }
    updateMutation.mutate({ 
      id: invoice._id, 
      status: "rejected", 
      reason: rejectionReason 
    });
  };

  const handleMarkAsPaid = (invoice: Invoice) => {
    if (window.confirm("Mark this invoice as paid?")) {
      updateMutation.mutate({ id: invoice._id, status: "paid" });
    }
  };

  const invoices: Invoice[] = Array.isArray(data) ? data : [];

  // Filter invoices by status for tabs
  const pendingInvoices = invoices.filter(inv => inv.status === "pending");
  const approvedInvoices = invoices.filter(inv => inv.status === "approved");
  const paidInvoices = invoices.filter(inv => inv.status === "paid");
  const rejectedInvoices = invoices.filter(inv => inv.status === "rejected");

  if (isLoading) return <div className="p-6">Loading invoices...</div>;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Invoice Approval</h1>
          <p className="text-gray-600 mt-1">Review and approve invoices submitted by vendors</p>
        </div>
        <div className="flex gap-2">
          <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-medium">
            {pendingInvoices.length} Pending
          </span>
        </div>
      </div>

      {/* Pending Approvals Section */}
      {pendingInvoices.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h2 className="font-semibold text-yellow-900 flex items-center gap-2 mb-4">
            <Clock className="h-5 w-5" />
            Pending Approvals ({pendingInvoices.length})
          </h2>
          <div className="grid gap-4">
            {pendingInvoices.map((invoice) => (
              <InvoiceCard
                key={invoice._id}
                invoice={invoice}
                onView={() => setSelectedInvoice(invoice)}
                onApprove={() => handleApprove(invoice)}
                onReject={() => setSelectedInvoice({ ...invoice, status: "rejected" } as Invoice)}
                showActions={true}
              />
            ))}
          </div>
        </div>
      )}

      {/* All Invoices Tabs */}
      <div className="bg-white rounded-lg shadow border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex gap-6 px-6">
            {[
              { key: "all", label: `All (${invoices.length})` },
              { key: "approved", label: `Approved (${approvedInvoices.length})` },
              { key: "paid", label: `Paid (${paidInvoices.length})` },
              { key: "rejected", label: `Rejected (${rejectedInvoices.length})` },
            ].map((tab) => (
              <button
                key={tab.key}
                className="py-4 text-sm font-medium text-gray-600 hover:text-gray-900 border-b-2 border-transparent hover:border-gray-300"
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Invoice #</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Vendor</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">PO Reference</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Submitted</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {invoices.map((invoice) => {
                  const StatusIcon = statusConfig[invoice.status]?.icon || Clock;
                  return (
                    <tr key={invoice._id} className="hover:bg-gray-50">
                      <td className="px-4 py-4 font-mono text-sm">
                        {invoice.invoiceNumber || invoice._id.slice(-8)}
                      </td>
                      <td className="px-4 py-4">
                        <div>
                          <p className="font-medium text-gray-900">{invoice.vendor?.name}</p>
                          <p className="text-sm text-gray-500">{invoice.createdBy?.email}</p>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-600">
                        {invoice.purchaseOrder?.poNumber || invoice.purchaseOrder?._id}
                      </td>
                      <td className="px-4 py-4 font-semibold text-gray-900">
                        ${invoice.totalAmount.toLocaleString()}
                      </td>
                      <td className="px-4 py-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusConfig[invoice.status]?.color}`}>
                          <StatusIcon className="h-3 w-3" />
                          {statusConfig[invoice.status]?.label || invoice.status}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-500">
                        {formatDate(invoice.createdAt)}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => setSelectedInvoice(invoice)}
                            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                          >
                            View
                          </button>
                          {invoice.status === "pending" && (
                            <>
                              <button
                                onClick={() => handleApprove(invoice)}
                                className="text-green-600 hover:text-green-800 text-sm font-medium"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => setSelectedInvoice({ ...invoice, status: "rejected" } as Invoice)}
                                className="text-red-600 hover:text-red-800 text-sm font-medium"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          {invoice.status === "approved" && (
                            <button
                              onClick={() => handleMarkAsPaid(invoice)}
                              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                            >
                              Mark Paid
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Detail/Action Modal */}
      {selectedInvoice && (
        <InvoiceDetailModal
          invoice={selectedInvoice}
          onClose={() => {
            setSelectedInvoice(null);
            setRejectionReason("");
          }}
          onApprove={() => handleApprove(selectedInvoice)}
          onReject={selectedInvoice.status === "rejected" ? () => handleReject(selectedInvoice) : undefined}
          rejectionReason={rejectionReason}
          setRejectionReason={setRejectionReason}
          isProcessing={updateMutation.isPending}
        />
      )}
    </div>
  );
}

// Invoice Card Component (for pending list)
function InvoiceCard({ 
  invoice, 
  onView, 
  onApprove, 
  onReject,
  showActions 
}: { 
  invoice: Invoice; 
  onView: () => void;
  onApprove: () => void;
  onReject: () => void;
  showActions: boolean;
}) {
  return (
    <div className="bg-white rounded-lg p-4 shadow-sm border border-yellow-300 flex justify-between items-center">
      <div className="flex-1">
        <div className="flex items-center gap-3 mb-2">
          <span className="font-mono text-sm text-gray-600">
            #{invoice.invoiceNumber || invoice._id.slice(-8)}
          </span>
          <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-0.5 rounded-full">
            Pending
          </span>
        </div>
        <h3 className="font-semibold text-gray-900">{invoice.vendor?.name}</h3>
        <p className="text-sm text-gray-600">PO: {invoice.purchaseOrder?._id}</p>
        <p className="text-lg font-bold text-gray-900 mt-1">
          ${invoice.totalAmount.toLocaleString()}
        </p>
      </div>
      
      {showActions && (
        <div className="flex gap-2">
          <button
            onClick={onView}
            className="p-2 text-gray-600 hover:bg-gray-100 rounded"
            title="View Details"
          >
            <Eye className="h-5 w-5" />
          </button>
          <button
            onClick={onApprove}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 font-medium"
          >
            Approve
          </button>
          <button
            onClick={onReject}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 font-medium"
          >
            Reject
          </button>
        </div>
      )}
    </div>
  );
}

// Detail Modal Component
function InvoiceDetailModal({ 
  invoice, 
  onClose, 
  onApprove, 
  onReject,
  rejectionReason,
  setRejectionReason,
  isProcessing
}: { 
  invoice: Invoice; 
  onClose: () => void; 
  onApprove: () => void;
  onReject?: () => void;
  rejectionReason: string;
  setRejectionReason: (reason: string) => void;
  isProcessing: boolean;
}) {
  const isRejecting = invoice.status === "rejected" && onReject;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-xl font-bold">Invoice Details</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            ✕
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Header Info */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-gray-500">Invoice Number</label>
              <p className="font-mono font-medium">{invoice.invoiceNumber || invoice._id}</p>
            </div>
            <div>
              <label className="text-sm text-gray-500">Status</label>
              <p>
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusConfig[invoice.status]?.color}`}>
                  {statusConfig[invoice.status]?.label || invoice.status}
                </span>
              </p>
            </div>
            <div>
              <label className="text-sm text-gray-500">Vendor</label>
              <p className="font-medium flex items-center gap-2">
                <User className="h-4 w-4" />
                {invoice.vendor?.name}
              </p>
              <p className="text-sm text-gray-600">{invoice.createdBy?.email}</p>
            </div>
            <div>
              <label className="text-sm text-gray-500">Submitted</label>
              <p className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                {formatDate(invoice.createdAt)}
              </p>
            </div>
          </div>

          {/* PO Info */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold mb-2">Purchase Order</h3>
            <p className="text-sm text-gray-600">PO ID: {invoice.purchaseOrder?._id}</p>
            <p className="text-sm text-gray-600">PO Status: {invoice.purchaseOrder?.status}</p>
          </div>

          {/* Amount */}
          <div className="border-t border-b border-gray-200 py-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Amount</span>
              <span className="text-2xl font-bold text-gray-900">
                ${invoice.totalAmount.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Description */}
          {invoice.description && (
            <div>
              <label className="text-sm text-gray-500">Description</label>
              <p className="mt-1 text-gray-700">{invoice.description}</p>
            </div>
          )}

          {/* Line Items */}
          {invoice.items && invoice.items.length > 0 && (
            <div>
              <h3 className="font-semibold mb-3">Line Items</h3>
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 py-2 text-left">Description</th>
                    <th className="px-3 py-2 text-right">Qty</th>
                    <th className="px-3 py-2 text-right">Unit Price</th>
                    <th className="px-3 py-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.items.map((item, idx) => (
                    <tr key={idx} className="border-t">
                      <td className="px-3 py-2">{item.description}</td>
                      <td className="px-3 py-2 text-right">{item.quantity}</td>
                      <td className="px-3 py-2 text-right">${item.unitPrice}</td>
                      <td className="px-3 py-2 text-right font-medium">
                        ${(item.quantity * item.unitPrice).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Rejection Reason Input */}
          {isRejecting && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <label className="block text-sm font-medium text-red-800 mb-2">
                Reason for Rejection <span className="text-red-600">*</span>
              </label>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="w-full border border-red-300 rounded px-3 py-2 focus:ring-2 focus:ring-red-500 focus:outline-none"
                rows={3}
                placeholder="Explain why this invoice is being rejected..."
              />
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50"
            disabled={isProcessing}
          >
            Close
          </button>
          
          {invoice.status === "pending" && (
            <>
              <button
                onClick={onApprove}
                disabled={isProcessing}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 flex items-center gap-2"
              >
                <CheckCircle className="h-4 w-4" />
                {isProcessing ? "Processing..." : "Approve Invoice"}
              </button>
              <button
                onClick={onReject}
                disabled={isProcessing}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50 flex items-center gap-2"
              >
                <XCircle className="h-4 w-4" />
                Reject
              </button>
            </>
          )}

          {isRejecting && (
            <button
              onClick={onReject}
              disabled={isProcessing || !rejectionReason.trim()}
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50 flex items-center gap-2"
            >
              <XCircle className="h-4 w-4" />
              {isProcessing ? "Processing..." : "Confirm Rejection"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}