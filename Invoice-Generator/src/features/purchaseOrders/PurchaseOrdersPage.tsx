import { useEffect, useState, useCallback } from "react";
import { Plus, Loader2 } from "lucide-react";
import { poApi } from "../../api/PoApi";

interface PO {
  _id: string;
  title: string;
  description?: string;
  totalAmount: number;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

export default function UserPOPage() {
  const [pos, setPos] = useState<PO[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<Partial<PO>>({});

  const fetchPOs = useCallback(async () => {
    try {
      setLoading(true);
      const data = await poApi.getAllPOs();
      setPos(data);
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to fetch POs");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchPOs(); }, [fetchPOs]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await poApi.createPO(form);
      setPos(prev => [created, ...prev]);
      closeModal();
    } catch (err: any) {
      alert(err.response?.data?.message || "Error creating PO");
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setForm({});
  };

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold">Purchase Orders</h1>

        <button 
          onClick={() => setShowModal(true)} 
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
        >
          <Plus size={18} /> New PO
        </button>
      </div>

      {/* TABLE */}
      <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-20 flex justify-center">
            <Loader2 className="animate-spin text-blue-500" />
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="min-w-[600px] w-full text-left border-collapse">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="p-4 font-semibold">Title</th>
                  <th className="p-4 font-semibold">Amount</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold">Created At</th>
                </tr>
              </thead>
              <tbody>
                {pos.map(po => (
                  <tr key={po._id} className="hover:bg-gray-50">
                    <td className="p-4 text-sm sm:text-base">{po.title}</td>
                    <td className="p-4 font-semibold">${po.totalAmount.toFixed(2)}</td>
                    <td className="p-4 capitalize">{po.status}</td>
                    <td className="p-4 whitespace-nowrap">
                      {new Date(po.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <form 
            onSubmit={handleSubmit} 
            className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-4 sm:p-6"
          >
            <h2 className="text-lg sm:text-xl font-bold mb-4">New Purchase Order</h2>

            <input 
              required 
              placeholder="Title" 
              className="w-full border p-2 rounded mb-3" 
              value={form.title || ""} 
              onChange={e => setForm({...form, title: e.target.value})} 
            />

            <textarea 
              placeholder="Description" 
              className="w-full border p-2 rounded mb-3" 
              value={form.description || ""} 
              onChange={e => setForm({...form, description: e.target.value})} 
            />

            <input 
              required 
              type="number" 
              step="0.01" 
              placeholder="Total Amount" 
              className="w-full border p-2 rounded mb-3" 
              value={form.totalAmount || ""} 
              onChange={e => setForm({...form, totalAmount: Number(e.target.value)})} 
            />

            <div className="flex flex-col sm:flex-row justify-end gap-3">
              <button 
                type="button" 
                onClick={closeModal} 
                className="w-full sm:w-auto px-4 py-2 border rounded"
              >
                Cancel
              </button>

              <button 
                type="submit" 
                className="w-full sm:w-auto px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Create
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}