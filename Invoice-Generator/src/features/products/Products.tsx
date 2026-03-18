import { useEffect, useState, useCallback } from "react";
import { Plus, Pencil, Trash2, Search, Loader2 } from "lucide-react";
import { productApi } from "../../api/ProductApi";

interface Product {
  _id: string;
  name: string;
  price: number;
  unit: string;
  sku?: string;
  description?: string;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<Partial<Product>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const data = await productApi.getAllProducts();
      setProducts(data);
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to load products");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        const updated = await productApi.updateProduct(editingId, form);
        setProducts(prev => prev.map(p => p._id === editingId ? updated : p));
      } else {
        const created = await productApi.createProduct(form);
        setProducts(prev => [created, ...prev]);
      }
      closeModal();
    } catch (err: any) {
      alert(err.response?.data?.message || "Error saving product");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await productApi.deleteProduct(id);
      setProducts(prev => prev.filter(p => p._id !== id));
    } catch (err: any) {
      alert("Delete failed");
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setForm({});
    setEditingId(null);
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Inventory</h1>
          <p className="text-gray-500 text-sm sm:text-base">Manage products and pricing</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="w-full md:w-auto flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg transition-colors"
        >
          <Plus size={18} /> Add Product
        </button>
      </div>

      {/* Controls */}
      <div className="mb-6 relative w-full sm:max-w-md">
        <Search size={18} className="absolute left-3 top-3 text-gray-400" />
        <input
          type="text"
          placeholder="Search by product name..."
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-20 flex justify-center">
            <Loader2 className="animate-spin text-blue-500" />
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="min-w-[600px] w-full text-left border-collapse">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="p-4 font-semibold text-gray-600">Product</th>
                  <th className="p-4 font-semibold text-gray-600">SKU</th>
                  <th className="p-4 font-semibold text-gray-600">Price</th>
                  <th className="p-4 font-semibold text-gray-600 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((p) => (
                  <tr key={p._id} className="hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0">
                    <td className="p-4">
                      <div className="font-medium text-gray-900 text-sm sm:text-base">{p.name}</div>
                      <div className="text-xs text-gray-400">{p.unit}</div>
                    </td>
                    <td className="p-4 text-sm font-mono text-gray-500">{p.sku || "N/A"}</td>
                    <td className="p-4 font-semibold text-blue-600">${p.price.toFixed(2)}</td>
                    <td className="p-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => { setForm(p); setEditingId(p._id); setShowModal(true); }}
                          className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg"
                        >
                          <Pencil size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(p._id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="p-4 sm:p-6 border-b">
              <h2 className="text-lg sm:text-xl font-bold">
                {editingId ? "Update Product" : "New Product"}
              </h2>
            </div>

            <div className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium mb-1">Product Name</label>
                <input required className="w-full border rounded-lg p-2" value={form.name || ""} onChange={e => setForm({...form, name: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Price ($)</label>
                <input required type="number" step="0.01" className="w-full border rounded-lg p-2" value={form.price || ""} onChange={e => setForm({...form, price: Number(e.target.value)})} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Unit (e.g. pcs)</label>
                <input required className="w-full border rounded-lg p-2" value={form.unit || ""} onChange={e => setForm({...form, unit: e.target.value})} />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea rows={3} className="w-full border rounded-lg p-2" value={form.description || ""} onChange={e => setForm({...form, description: e.target.value})} />
              </div>
            </div>

            <div className="p-4 sm:p-6 bg-gray-50 flex flex-col sm:flex-row justify-end gap-3">
              <button type="button" onClick={closeModal} className="w-full sm:w-auto px-4 py-2 font-medium">
                Cancel
              </button>
              <button type="submit" className="w-full sm:w-auto px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700">
                {editingId ? "Save Changes" : "Create Product"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}