import { useEffect, useState, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { poApi } from "../../api/PoApi";
import { 
  Loader2, 
  Check, 
  X, 
  Trash2, 
  Search, 
  Filter, 
  Eye, 
  Calendar, 
  User, 
  Package, 
  AlertCircle,
  CheckCircle2,
  XCircle,
  Clock,
  FileText,
  Copy
} from "lucide-react";
import toast from "react-hot-toast";

interface POItem {
  product: { 
    _id: string; 
    name: string; 
    sku?: string; 
    price?: number;
    image?: string;
  };
  quantity: number;
  unitPrice?: number;
}

interface PO {
  _id: string;
  poNumber?: string;
  vendor: { 
    _id: string; 
    name: string; 
    email: string;
    phone?: string;
  };
  items: POItem[];
  status: "pending" | "approved" | "rejected" | "cancelled";
  createdBy: { 
    _id: string; 
    name: string;
    email?: string;
  };
  createdAt: string;
  updatedAt?: string;
  totalAmount?: number;
  billingAddress?: string;
  shippingAddress?: string;
  notes?: string;
  rejectionReason?: string;
  approvedBy?: {
    _id: string;
    name: string;
  };
  approvedAt?: string;
  vendorId?: string; // Added to support mock vendors
}

type FilterStatus = "all" | "pending" | "approved" | "rejected" | "cancelled";

export default function AdminPOPage() {
  const [POs, setPOs] = useState<PO[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("all");
  const [selectedPO, setSelectedPO] = useState<PO | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [poToReject, setPoToReject] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const navigate = useNavigate();

  const fetchPOs = useCallback(async () => {
    try {
      setLoading(true);
      const data = await poApi.getAllPOs();
      setPOs(Array.isArray(data) ? data : data.purchaseOrders || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to fetch POs");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPOs();
  }, [fetchPOs]);

  // Filter and search POs
  const filteredPOs = useMemo(() => {
    return POs.filter((po) => {
      const matchesSearch = 
        po.vendor?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        po.poNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        po._id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        po.createdBy?.name?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = statusFilter === "all" || po.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  }, [POs, searchQuery, statusFilter]);

  // Stats
  const stats = useMemo(() => ({
    total: POs.length,
    pending: POs.filter(p => p.status === "pending").length,
    approved: POs.filter(p => p.status === "approved").length,
    rejected: POs.filter(p => p.status === "rejected").length,
    totalValue: POs.reduce((sum, po) => sum + (po.totalAmount || 0), 0)
  }), [POs]);

  const handleApprove = async (id: string) => {
    setActionLoading(id);
    try {
      const updated = await poApi.updatePOStatus(id, "approved");
      setPOs((prev) => prev.map((po) => (po._id === id ? { ...po, ...updated } : po)));
      toast.success("Purchase Order approved successfully");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to approve PO");
    } finally {
      setActionLoading(null);
    }
  };

  const openRejectModal = (id: string) => {
    setPoToReject(id);
    setRejectionReason("");
    setShowRejectModal(true);
  };

  const handleReject = async () => {
    if (!poToReject || !rejectionReason.trim()) {
      toast.error("Please provide a rejection reason");
      return;
    }
    
    setActionLoading(poToReject);
    try {
      const updated = await poApi.updatePOStatus(poToReject, "rejected");
      setPOs((prev) => prev.map((po) => (po._id === poToReject ? { ...po, ...updated } : po)));
      toast.success("Purchase Order rejected");
      setShowRejectModal(false);
      setPoToReject(null);
      setRejectionReason("");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to reject PO");
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this PO? This action cannot be undone.")) return;
    
    setActionLoading(id);
    try {
      await poApi.deletePO(id);
      setPOs((prev) => prev.filter((po) => po._id !== id));
      toast.success("Purchase Order deleted");
    } catch (err: any) {
      toast.error("Delete failed");
    } finally {
      setActionLoading(null);
    }
  };

  const calculateTotal = (items: POItem[]) => {
    return items.reduce((sum, item) => {
      const price = item.unitPrice || item.product?.price || 0;
      return sum + (price * item.quantity);
    }, 0);
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "approved":
        return { 
          color: "bg-green-100 text-green-800 border-green-200", 
          icon: CheckCircle2,
          label: "Approved"
        };
      case "rejected":
        return { 
          color: "bg-red-100 text-red-800 border-red-200", 
          icon: XCircle,
          label: "Rejected"
        };
      case "pending":
        return { 
          color: "bg-yellow-100 text-yellow-800 border-yellow-200", 
          icon: Clock,
          label: "Pending"
        };
      case "cancelled":
        return { 
          color: "bg-gray-100 text-gray-800 border-gray-200", 
          icon: AlertCircle,
          label: "Cancelled"
        };
      default:
        return { 
          color: "bg-gray-100 text-gray-800", 
          icon: Clock,
          label: status
        };
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
          <p className="text-gray-600">Loading Purchase Orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Purchase Orders</h1>
          <p className="text-gray-600 mt-1">Review and approve purchase orders from vendors</p>
        </div>
        <button
          onClick={fetchPOs}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Loader2 className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          title="Total POs"
          value={stats.total}
          color="blue"
        />
        <StatCard
          title="Pending"
          value={stats.pending}
          color="yellow"
        />
        <StatCard
          title="Approved"
          value={stats.approved}
          color="green"
        />
        <StatCard
          title="Total Value"
          value={`$${stats.totalValue.toLocaleString()}`}
          color="purple"
        />
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by vendor, PO number, or creator..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-5 w-5 text-gray-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as FilterStatus)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Pending Approvals Alert */}
      {stats.pending > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-center gap-3">
          <AlertCircle className="h-5 w-5 text-yellow-600" />
          <p className="text-yellow-800">
            <span className="font-semibold">{stats.pending}</span> purchase order{stats.pending !== 1 ? "s" : ""} pending approval
          </p>
        </div>
      )}

      {/* POs Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="p-4 font-semibold text-gray-700">PO Details</th>
                <th className="p-4 font-semibold text-gray-700">Vendor</th>
                <th className="p-4 font-semibold text-gray-700">Items</th>
                <th className="p-4 font-semibold text-gray-700">Total</th>
                <th className="p-4 font-semibold text-gray-700">Status</th>
                <th className="p-4 font-semibold text-gray-700">Created</th>
                <th className="p-4 font-semibold text-gray-700 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredPOs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-gray-500">
                    <Package className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                    <p className="text-lg font-medium">No purchase orders found</p>
                    <p className="text-sm">Try adjusting your search or filters</p>
                  </td>
                </tr>
              ) : (
                filteredPOs.map((po) => {
                  const statusConfig = getStatusConfig(po.status);
                  const StatusIcon = statusConfig.icon;
                  const total = po.totalAmount || calculateTotal(po.items);

                  return (
                    <tr 
                      key={po._id} 
                      className="hover:bg-gray-50 transition-colors group"
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <div>
                            <p className="font-mono font-medium text-gray-900 flex items-center gap-1.5">
                              #{po.poNumber || po._id.slice(-8).toUpperCase()}
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigator.clipboard.writeText(po._id);
                                  toast.success("Copied Full ID");
                                }}
                                className="p-1 hover:bg-gray-200 rounded text-gray-400 hover:text-gray-600 transition-colors"
                                title="Copy Full ID"
                              >
                                <Copy size={12} />
                              </button>
                            </p>
                            <p className="text-xs text-gray-500 mt-0.5">
                              by {po.createdBy?.name || "Unknown"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <User className="h-4 w-4 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{po.vendor?.name || po.vendorId || "Unknown Vendor"}</p>
                            <p className="text-xs text-gray-500">{po.vendor?.email || ""}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="space-y-1">
                          {po.items.slice(0, 2).map((item, i) => (
                            <p key={i} className="text-sm text-gray-600">
                              {item.product?.name} 
                              <span className="text-gray-400"> × {item.quantity}</span>
                            </p>
                          ))}
                          {po.items.length > 2 && (
                            <p className="text-xs text-gray-400">
                              +{po.items.length - 2} more items
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="p-4">
                        <p className="font-semibold text-gray-900">
                          ${total.toLocaleString()}
                        </p>
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${statusConfig.color}`}>
                          <StatusIcon className="h-3.5 w-3.5" />
                          {statusConfig.label}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-1.5 text-sm text-gray-600">
                          <Calendar className="h-4 w-4" />
                          {formatDate(po.createdAt)}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => setSelectedPO(po)}
                            className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                            title="View Details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          
                          {po.status === "pending" && (
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => handleApprove(po._id)}
                                disabled={actionLoading === po._id}
                                className="flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white hover:bg-green-700 rounded-lg transition-colors disabled:opacity-50 text-xs font-bold whitespace-nowrap"
                                title="Approve"
                              >
                                {actionLoading === po._id ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  <Check className="h-3 w-3" />
                                )}
                                Approve
                              </button>
                              <button
                                onClick={() => {
                                  handleApprove(po._id);
                                  navigate(`/dashboard/invoices?poId=${po._id}`);
                                }}
                                disabled={actionLoading === po._id}
                                className="flex items-center gap-1 px-3 py-1.5 bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg transition-colors disabled:opacity-50 text-xs font-bold whitespace-nowrap"
                                title="Approve & Generate Invoice"
                              >
                                {actionLoading === po._id ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  <FileText className="h-3 w-3" />
                                )}
                                + Invoice
                              </button>
                              <button
                                onClick={() => openRejectModal(po._id)}
                                disabled={actionLoading === po._id}
                                className="flex items-center gap-1 px-3 py-1.5 bg-amber-500 text-white hover:bg-amber-600 rounded-lg transition-colors disabled:opacity-50 text-xs font-bold whitespace-nowrap"
                                title="Reject"
                              >
                                <X className="h-3 w-3" />
                                Reject
                              </button>
                            </div>
                          )}
                          
                          {po.status === "approved" && (
                            <button
                              onClick={() => navigate(`/dashboard/invoices?poId=${po._id}`)}
                              className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition-colors text-xs font-bold whitespace-nowrap"
                              title="Go to Invoices"
                            >
                              <FileText className="h-3 w-3" />
                              View Invoice
                            </button>
                          )}
                          
                          <button
                            onClick={() => handleDelete(po._id)}
                            disabled={actionLoading === po._id}
                            className="p-2 bg-red-600 text-white hover:bg-red-700 rounded-lg transition-colors disabled:opacity-50"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Rejection Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Reject Purchase Order</h3>
            <p className="text-gray-600 mb-4">
              Please provide a reason for rejecting this PO. This will be visible to the vendor.
            </p>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Enter rejection reason..."
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none resize-none"
              rows={4}
            />
            <div className="flex justify-end gap-3 mt-4">
              <button
                onClick={() => {
                  setShowRejectModal(false);
                  setPoToReject(null);
                  setRejectionReason("");
                }}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                disabled={!rejectionReason.trim() || actionLoading === poToReject}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {actionLoading === poToReject && <Loader2 className="h-4 w-4 animate-spin" />}
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {selectedPO && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold text-gray-900">
                  PO #{selectedPO.poNumber || selectedPO._id.slice(-8).toUpperCase()}
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  Created {formatDate(selectedPO.createdAt)}
                </p>
              </div>
              <button
                onClick={() => setSelectedPO(null)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Status Badge */}
              <div className="flex items-center gap-3">
                <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium border ${getStatusConfig(selectedPO.status).color}`}>
                  {(() => {
                    const Icon = getStatusConfig(selectedPO.status).icon;
                    return <Icon className="h-4 w-4" />;
                  })()}
                  {getStatusConfig(selectedPO.status).label}
                </span>
                {selectedPO.approvedBy && (
                  <span className="text-sm text-gray-500">
                    by {selectedPO.approvedBy.name} on {formatDate(selectedPO.approvedAt || selectedPO.updatedAt || "")}
                  </span>
                )}
              </div>

              {/* Vendor Info */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Vendor Information
                </h4>
                <p className="font-medium">{selectedPO.vendor?.name}</p>
                <p className="text-gray-600 text-sm">{selectedPO.vendor?.email}</p>
                {selectedPO.vendor?.phone && (
                  <p className="text-gray-600 text-sm">{selectedPO.vendor.phone}</p>
                )}
              </div>

              {/* Addresses */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-blue-50/50 rounded-lg p-4 border border-blue-100">
                  <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2 text-sm uppercase">
                    Billing Address
                  </h4>
                  <p className="text-gray-700 text-sm whitespace-pre-wrap">
                    {selectedPO.billingAddress || "Not specified"}
                  </p>
                </div>
                <div className="bg-indigo-50/50 rounded-lg p-4 border border-indigo-100">
                  <h4 className="font-semibold text-indigo-900 mb-2 flex items-center gap-2 text-sm uppercase">
                    Shipping Address
                  </h4>
                  <p className="text-gray-700 text-sm whitespace-pre-wrap">
                    {selectedPO.shippingAddress || "Not specified"}
                  </p>
                </div>
              </div>

              {/* Items */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Package className="h-4 w-4" />
                  Order Items
                </h4>
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left font-medium">Product</th>
                        <th className="px-4 py-3 text-right font-medium">Qty</th>
                        <th className="px-4 py-3 text-right font-medium">Unit Price</th>
                        <th className="px-4 py-3 text-right font-medium">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {selectedPO.items.map((item, i) => {
                        const price = item.unitPrice || item.product?.price || 0;
                        return (
                          <tr key={i}>
                            <td className="px-4 py-3">
                              <p className="font-medium">{item.product?.name}</p>
                              {item.product?.sku && (
                                <p className="text-xs text-gray-500">SKU: {item.product.sku}</p>
                              )}
                            </td>
                            <td className="px-4 py-3 text-right">{item.quantity}</td>
                            <td className="px-4 py-3 text-right">${price.toFixed(2)}</td>
                            <td className="px-4 py-3 text-right font-medium">
                              ${(price * item.quantity).toFixed(2)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot className="bg-gray-50 font-semibold">
                      <tr>
                        <td colSpan={3} className="px-4 py-3 text-right">Total</td>
                        <td className="px-4 py-3 text-right">
                          ${(selectedPO.totalAmount || calculateTotal(selectedPO.items)).toFixed(2)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* Creation Metadata (Help Admin see who and when) */}
              <div className="grid grid-cols-2 gap-4 text-xs text-gray-500 bg-gray-50 p-4 rounded-lg">
                 <div>
                   <p className="font-bold uppercase mb-1">Created By</p>
                   <p>{selectedPO.createdBy?.name || "System"} ({selectedPO.createdBy?.email || "N/A"})</p>
                 </div>
                 <div>
                   <p className="font-bold uppercase mb-1">Creation Date</p>
                   <p>{formatDate(selectedPO.createdAt)}</p>
                 </div>
              </div>

              {/* Rejection Reason */}
              {selectedPO.rejectionReason && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <h4 className="font-semibold text-red-800 mb-1">Rejection Reason</h4>
                  <p className="text-red-700 text-sm">{selectedPO.rejectionReason}</p>
                </div>
              )}

              {/* Notes */}
              {selectedPO.notes && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Notes</h4>
                  <p className="text-gray-600 text-sm bg-gray-50 p-3 rounded-lg">
                    {selectedPO.notes}
                  </p>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => setSelectedPO(null)}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Close
              </button>
              {selectedPO.status === "pending" && (
                <>
                  <button
                    onClick={() => {
                      setSelectedPO(null);
                      openRejectModal(selectedPO._id);
                    }}
                    className="px-4 py-2 bg-amber-500 text-white hover:bg-amber-600 rounded-lg transition-colors"
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => {
                      handleApprove(selectedPO._id);
                      setSelectedPO(null);
                    }}
                    disabled={actionLoading === selectedPO._id}
                    className="px-4 py-2 bg-green-600 text-white hover:bg-green-700 rounded-lg transition-colors disabled:opacity-50"
                  >
                    {actionLoading === selectedPO._id ? "Approving..." : "Approve PO"}
                  </button>
                  <button
                    onClick={async () => {
                      setActionLoading(selectedPO._id);
                      try {
                        await poApi.updatePOStatus(selectedPO._id, "approved");
                        navigate(`/dashboard/invoices?poId=${selectedPO._id}`);
                        setSelectedPO(null);
                        toast.success("PO Approved! Generating Invoice...");
                      } catch (error: any) {
                        toast.error(error.response?.data?.message || "Failed to approve PO");
                      } finally {
                        setActionLoading(null);
                      }
                    }}
                    disabled={actionLoading === selectedPO._id}
                    className="px-4 py-2 bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Approve & Generate Invoice
                  </button>
                </>
              )}
              {selectedPO.status === "approved" && (
                <button
                  onClick={() => {
                    navigate(`/dashboard/invoices?poId=${selectedPO._id}`);
                    setSelectedPO(null);
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                  <FileText className="h-4 w-4" />
                  Generate Invoice
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Stat Card Component
function StatCard({ 
  title, 
  value, 
  color 
}: { 
  title: string; 
  value: string | number; 
  color: "blue" | "yellow" | "green" | "purple" | "red" | "gray";
}) {
  const colors = {
    blue: "bg-blue-50 border-blue-200 text-blue-800",
    yellow: "bg-yellow-50 border-yellow-200 text-yellow-800",
    green: "bg-green-50 border-green-200 text-green-800",
    purple: "bg-purple-50 border-purple-200 text-purple-800",
    red: "bg-red-50 border-red-200 text-red-800",
    gray: "bg-gray-50 border-gray-200 text-gray-800",
  };

  return (
    <div className={`${colors[color]} border rounded-xl p-4`}>
      <p className="text-sm font-medium opacity-80">{title}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
    </div>
  );
}