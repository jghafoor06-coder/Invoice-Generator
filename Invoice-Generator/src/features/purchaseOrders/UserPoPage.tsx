import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { poApi } from "../../api/PoApi";
import { vendorApi } from "../../api/VendorApi";
import { productApi } from "../../api/ProductApi";
import { 
  Loader2, Plus, X, Trash2, CheckCircle, AlertCircle, Database, ShoppingCart, FileText
} from "lucide-react";

// --- (Storage utilities removed as they are no longer needed for PO sync) ---

export default function UserPOPage() {
  const navigate = useNavigate();
  
  // Admin detection for fallback/redirection
  const userStr = localStorage.getItem("user");
  const userData = userStr ? JSON.parse(userStr) : null;
  const isAdmin = userData?.role === 'admin';

  // --- STATE ---
  const [POs, setPOs] = useState<any[]>([]);
  const [vendors, setVendors] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{type: 'success' | 'error', text: string} | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState("");
  const [items, setItems] = useState([{ product: "", quantity: 1, price: 0 }]);
  const [billingAddress, setBillingAddress] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [expandedPOs, setExpandedPOs] = useState<string[]>([]);

  // --- INITIALIZATION ---
  const initializeData = useCallback(async () => {
    setLoading(true);
    setStatusMsg(null);
    
    try {
      const [apiVendors, apiProducts, apiPOs] = await Promise.all([
        vendorApi.getAllVendors().catch(() => []),
        productApi.getAllProducts().catch(() => []),
        poApi.getAllPOs().catch(() => [])
      ]);

      setVendors(apiVendors);
      setProducts(apiProducts);
      setPOs(apiPOs);
      
    } catch (err: any) {
      console.error("Initialization error:", err);
      setStatusMsg({ 
        type: 'error', 
        text: 'Failed to sync with server. Please check your connection.' 
      });
    } finally {
      setLoading(false);
    }
  }, []);

  // --- LIFECYCLE ---
  useEffect(() => { 
    initializeData(); 
  }, [initializeData]);

  // Auto-clear status message
  useEffect(() => {
    if (statusMsg) {
      const timer = setTimeout(() => setStatusMsg(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [statusMsg]);

  // --- HANDLERS ---
  const handleProductChange = (index: number, productId: string) => {
    const prod = products.find(p => p._id === productId);
    const newItems = [...items];
    newItems[index] = { ...newItems[index], product: productId, price: prod?.price || 0 };
    setItems(newItems);
  };

  const calculateTotal = (lineItems: any[] = items) => 
    lineItems.reduce((acc, i) => acc + (i.price * i.quantity), 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!billingAddress.trim() || !shippingAddress.trim()) {
      setStatusMsg({ type: 'error', text: 'Please provide both billing and shipping addresses.' });
      return;
    }
    setSubmitting(true);
    setStatusMsg(null);

    try {
      const payload = {
        vendor: selectedVendor,
        items: items.map(i => ({ 
          product: i.product, 
          quantity: i.quantity, 
          price: i.price 
        })),
        billingAddress,
        shippingAddress
      };

      const apiResponse = await poApi.createPO(payload);
      
      if (apiResponse) {
        setPOs(prev => [apiResponse, ...prev]);
        setStatusMsg({ type: 'success', text: 'Purchase order created successfully!' });
        setShowModal(false);
        // Reset form
        setItems([{ product: "", quantity: 1, price: 0 }]);
        setSelectedVendor("");
        setBillingAddress("");
        setShippingAddress("");
      }
      
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || "Failed to create purchase order.";
      setStatusMsg({ type: 'error', text: `Failed: ${errorMsg}` });
    } finally {
      setSubmitting(false);
    }
  };

  const toggleExpand = (poId: string) => {
    setExpandedPOs(prev => 
      prev.includes(poId) ? prev.filter(id => id !== poId) : [...prev, poId]
    );
  };


  const handleExportData = () => {
    const dataStr = JSON.stringify({ POs, vendors, products }, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `purchase_orders_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  // --- RENDER ---
  return (
    <div className="p-8 bg-slate-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        
        {/* Status Message */}
        {statusMsg && !showModal && (
          <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4 ${
            statusMsg.type === 'success' 
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
              : 'bg-rose-50 text-rose-700 border border-rose-200'
          }`}>
            {statusMsg.type === 'success' ? <CheckCircle size={20}/> : <AlertCircle size={20}/>}
            <span className="font-medium">{statusMsg.text}</span>
          </div>
        )}

        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Purchase Orders</h1>
            {isAdmin && (
              <div className="mt-2 bg-blue-50 border border-blue-200 rounded-xl p-3 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-3">
                  <Database className="text-blue-600" size={18} />
                  <div>
                    <p className="text-sm font-bold text-blue-900 leading-none">Admin View Recommended</p>
                    <p className="text-[10px] text-blue-700 mt-1">You are currently in the simplified User View.</p>
                  </div>
                </div>
                <button 
                  onClick={() => window.location.reload()} 
                  className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
                >
                  Switch to Admin Management
                </button>
              </div>
            )}
            <p className="text-slate-500 text-sm mt-2">
              Review and manage procurement requests. 
              <span className="ml-2 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                {POs.length} orders synced with server
              </span>
            </p>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={handleExportData}
              className="bg-slate-600 hover:bg-slate-700 text-white px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2 transition-all text-sm"
              title="Export all data as JSON"
            >
              <Database size={16} /> Export
            </button>
            <button 
              onClick={() => setShowModal(true)} 
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl shadow-lg flex items-center gap-2 transition-all"
            >
              <Plus size={18} /> New Request
            </button>
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-20 flex flex-col items-center gap-4">
              <Loader2 className="animate-spin text-blue-600" size={32} />
              <p className="text-slate-400 font-medium">Loading persistent data...</p>
            </div>
          ) : (
            <table className="w-full text-left">
              <thead className="bg-slate-50/80 border-b border-slate-100">
                <tr>
                  <th className="p-5 text-xs font-bold uppercase tracking-wider text-slate-500">ID</th>
                  <th className="p-5 text-xs font-bold uppercase tracking-wider text-slate-500">Vendor</th>
                  <th className="p-5 text-xs font-bold uppercase tracking-wider text-slate-500">Items</th>
                  <th className="p-5 text-xs font-bold uppercase tracking-wider text-slate-500 text-right">Total</th>
                  <th className="p-5 text-xs font-bold uppercase tracking-wider text-slate-500 text-center">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {POs.length > 0 ? POs.map(po => (
                  <React.Fragment key={po._id}>
                    <tr className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-5 text-xs text-slate-400 font-mono">{po._id?.slice(-8)}</td>
                      <td className="p-5 font-semibold text-slate-700">
                        {po.vendor?.name || "Unknown Vendor"}
                      </td>
                      <td className="p-5 text-sm text-slate-500">
                        {po.items?.length || 0} line items
                      </td>
                      <td className="p-5 text-right font-mono font-bold text-slate-900">
                        ${calculateTotal(po.items).toLocaleString()}
                      </td>
                      <td className="p-5 text-center">
                        <button 
                          onClick={() => toggleExpand(po._id)} 
                          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                        >
                          {expandedPOs.includes(po._id) ? "Hide" : "View"}
                        </button>
                      </td>
                    </tr>
                    
                    {/* Expanded Details */}
                    {expandedPOs.includes(po._id) && (
                      <tr className="bg-slate-50/50">
                        <td colSpan={5} className="p-5">
                          <div className="mb-4 text-xs text-slate-400 flex flex-wrap gap-x-6 gap-y-2">
                            <span>Created: {new Date(po.createdAt).toLocaleString()}</span>
                            <span>By: {po.createdBy?.name || po.createdBy || 'Unknown'}</span>
                            <span className={`capitalize font-bold ${
                              po.status === 'approved' ? 'text-emerald-600' : 
                              po.status === 'rejected' ? 'text-rose-600' : 'text-amber-600'
                            }`}>
                              Status: {po.status}
                            </span>
                            {po.status === 'approved' && (
                              <button 
                                onClick={() => navigate(`/dashboard/my-invoices?poId=${po._id}`)}
                                className="ml-auto bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1.5 transition-all shadow-sm"
                              >
                                <FileText size={12} /> View Invoice
                              </button>
                            )}
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                            <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100">
                              <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Billing Address</p>
                              <p className="text-sm text-slate-700 whitespace-pre-wrap">{po.billingAddress || 'N/A'}</p>
                            </div>
                            <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-100">
                              <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Shipping Address</p>
                              <p className="text-sm text-slate-700 whitespace-pre-wrap">{po.shippingAddress || 'N/A'}</p>
                            </div>
                          </div>
                          <table className="w-full text-left border-t border-slate-200">
                            <thead>
                              <tr className="text-xs text-slate-500 uppercase font-bold">
                                <th className="p-2">Product</th>
                                <th className="p-2 text-center">Quantity</th>
                                <th className="p-2 text-right">Unit Price</th>
                                <th className="p-2 text-right">Subtotal</th>
                              </tr>
                            </thead>
                            <tbody>
                              {po.items.map((item: any, idx: number) => (
                                <tr key={idx} className="border-b border-slate-100">
                                  <td className="p-2 font-medium text-slate-700">
                                    {item.productObj?.name || (typeof item.product === 'object' ? item.product?.name : item.product) || "Unknown"}
                                  </td>
                                  <td className="p-2 text-center">{item.quantity}</td>
                                  <td className="p-2 text-right">${item.price.toLocaleString()}</td>
                                  <td className="p-2 text-right font-semibold">
                                    ${(item.price * item.quantity).toLocaleString()}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                )) : (
                  <tr>
                    <td colSpan={5} className="p-16 text-center">
                      <div className="flex flex-col items-center gap-3 text-slate-400">
                        <ShoppingCart size={48} className="opacity-20" />
                        <p className="font-medium">No purchase orders found.</p>
                        <p className="text-sm">Create your first order to see it here.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer Actions (Defunct storage clear removed) */}

        {/* Create Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-3xl w-full max-w-xl p-8 shadow-2xl relative animate-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-800">Create Order</h2>
                <button 
                  onClick={() => {setShowModal(false); setStatusMsg(null);}} 
                  className="text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              {statusMsg && (
                <div className={`mb-6 p-3 rounded-lg flex items-center gap-2 text-sm ${
                  statusMsg.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                }`}>
                  <AlertCircle size={16}/>
                  <span className="font-medium">{statusMsg.text}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-2">
                    Select Vendor
                  </label>
                  <select 
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                    value={selectedVendor} 
                    onChange={e => setSelectedVendor(e.target.value)}
                    required
                  >
                    <option value="">Select a vendor...</option>
                    {vendors.map(v => (
                      <option key={v._id} value={v._id}>{v.name}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-2">
                      Billing Address
                    </label>
                    <textarea 
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                      rows={2}
                      value={billingAddress}
                      onChange={e => setBillingAddress(e.target.value)}
                      placeholder="Enter billing address"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-2">
                      Shipping Address
                    </label>
                    <textarea 
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                      rows={2}
                      value={shippingAddress}
                      onChange={e => setShippingAddress(e.target.value)}
                      placeholder="Enter shipping address"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1">
                    Products
                  </label>
                  {items.map((item, index) => (
                    <div key={index} className="flex gap-3">
                      <select 
                        className="flex-1 p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                        value={item.product}
                        onChange={e => handleProductChange(index, e.target.value)}
                        required
                      >
                        <option value="">Select Product</option>
                        {products.map(p => (
                          <option key={p._id} value={p._id}>
                            {p.name} (${p.price})
                          </option>
                        ))}
                      </select>
                      <input 
                        type="number" 
                        min="1"
                        className="w-24 p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-center focus:ring-2 focus:ring-blue-500"
                        value={item.quantity} 
                        onChange={e => {
                          const n = [...items]; 
                          n[index].quantity = Math.max(1, Number(e.target.value)); 
                          setItems(n);
                        }}
                      />
                      {items.length > 1 && (
                        <button 
                          type="button" 
                          onClick={() => setItems(items.filter((_, i) => i !== index))} 
                          className="text-rose-400 hover:text-rose-600 p-2"
                        >
                          <Trash2 size={20}/>
                        </button>
                      )}
                    </div>
                  ))}
                  <button 
                    type="button" 
                    onClick={() => setItems([...items, { product: "", quantity: 1, price: 0 }])} 
                    className="text-blue-600 text-xs font-bold hover:text-blue-700"
                  >
                    + Add Line Item
                  </button>
                </div>

                <div className="pt-6 border-t border-slate-100 flex justify-between items-center">
                  <div>
                    <p className="text-slate-400 text-[10px] font-bold uppercase">Estimated Total</p>
                    <p className="text-2xl font-black text-slate-800">
                      ${calculateTotal().toLocaleString()}
                    </p>
                  </div>
                  <button 
                    type="submit" 
                    disabled={submitting || !selectedVendor}
                    className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all"
                  >
                    {submitting ? <Loader2 className="animate-spin" size={18}/> : 'Submit PO'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}