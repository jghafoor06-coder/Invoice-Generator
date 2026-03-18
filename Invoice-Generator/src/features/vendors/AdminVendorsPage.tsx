// src/features/vendors/AdminVendorsPage.tsx

import { useEffect, useState } from "react";
import { vendorApi } from "../../api/VendorApi";

interface Vendor {
  _id: string;
  name: string;
  email: string;
  phone: string;
  companyName: string;
  address: string;
}

export default function AdminVendorsPage() {

  const [vendors,setVendors] = useState<Vendor[]>([]);
  const [search,setSearch] = useState("");
  const [selected,setSelected] = useState<string[]>([]);
  const [deleteMany,setDeleteMany] = useState(false);

  const [editingVendor,setEditingVendor] = useState<Vendor | null>(null);
  const [deleteVendor,setDeleteVendor] = useState<Vendor | null>(null);

  const [form,setForm] = useState({
    name:"",
    email:"",
    phone:"",
    companyName:"",
    address:""
  });

  const [page,setPage] = useState(1);
  const perPage = 5;

  useEffect(()=>{
    fetchVendors();
  },[])

  const fetchVendors = async()=>{
    const data = await vendorApi.getAllVendors();
    setVendors(data);
  }

  const handleChange = (e:any)=>{
    setForm({...form,[e.target.name]:e.target.value});
  }

  const handleSubmit = async(e:any)=>{
    e.preventDefault();

    if(editingVendor){

      const updated = await vendorApi.updateVendor(editingVendor._id,form);

      setVendors(vendors.map(v =>
        v._id === editingVendor._id ? updated : v
      ));

      setEditingVendor(null);

    } else {

      const newVendor = await vendorApi.createVendor(form);
      setVendors([...vendors,newVendor]);

    }

    setForm({
      name:"",
      email:"",
      phone:"",
      companyName:"",
      address:""
    });
  }

  const confirmDelete = async()=>{
    if(!deleteVendor) return;

    await vendorApi.deleteVendor(deleteVendor._id);

    setVendors(vendors.filter(v => v._id !== deleteVendor._id));
    setDeleteVendor(null);
  }

  const confirmBulkDelete = async()=>{

    await Promise.all(
      selected.map(id => vendorApi.deleteVendor(id))
    );

    setVendors(vendors.filter(v => !selected.includes(v._id)));
    setSelected([]);
    setDeleteMany(false);
  }

  const toggleSelect = (id:string)=>{
    setSelected(prev =>
      prev.includes(id)
      ? prev.filter(i=>i!==id)
      : [...prev,id]
    );
  }

  const toggleSelectAll = (ids:string[])=>{
    if(selected.length === ids.length){
      setSelected([]);
    }else{
      setSelected(ids);
    }
  }

  const filtered = vendors.filter(v =>
    v.name.toLowerCase().includes(search.toLowerCase()) ||
    v.companyName.toLowerCase().includes(search.toLowerCase()) ||
    v.email.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(filtered.length/perPage);

  const paginated = filtered.slice(
    (page-1)*perPage,
    page*perPage
  );

  return (

<div className="min-h-screen bg-gray-100 p-4 sm:p-6 md:p-8">

<div className="max-w-7xl mx-auto">

{/* HEADER */}

<div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-8">

<h1 className="text-2xl sm:text-3xl font-bold">
Vendor Dashboard
</h1>

<div className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full md:w-auto">

<input
placeholder="Search vendors..."
value={search}
onChange={(e)=>setSearch(e.target.value)}
className="border border-gray-300 px-4 py-2 rounded-lg w-full sm:w-auto"
/>

{selected.length > 0 && (

<button
onClick={()=>setDeleteMany(true)}
className="bg-rose-600 text-white px-4 py-2 rounded-lg w-full sm:w-auto"
>
Delete Selected ({selected.length})
</button>

)}

</div>

</div>


{/* ADD FORM */}

<form
onSubmit={handleSubmit}
className="bg-white p-4 sm:p-6 md:p-8 rounded-xl shadow mb-10 grid grid-cols-1 md:grid-cols-2 gap-4"
>

<input name="name" placeholder="Vendor Name" value={form.name} onChange={handleChange} className="border border-gray-300 p-3 rounded"/>

<input name="email" placeholder="Email" value={form.email} onChange={handleChange} className="border border-gray-300 p-3 rounded"/>

<input name="phone" placeholder="Phone" value={form.phone} onChange={handleChange} className="border border-gray-300 p-3 rounded"/>

<input name="companyName" placeholder="Company" value={form.companyName} onChange={handleChange} className="border border-gray-300 p-3 rounded"/>

<input name="address" placeholder="Address" value={form.address} onChange={handleChange} className="border border-gray-300 p-3 rounded md:col-span-2"/>

<button className="bg-blue-600 text-white py-3 rounded md:col-span-2">
Add Vendor
</button>

</form>


{/* TABLE */}

<div className="bg-white rounded-xl shadow overflow-hidden">

<div className="w-full overflow-x-auto">

<table className="min-w-[800px] w-full">

<thead className="bg-gray-50">

<tr className="text-left text-sm text-gray-600">

<th className="p-4">

<input
type="checkbox"
checked={selected.length === paginated.length && paginated.length>0}
onChange={()=>toggleSelectAll(paginated.map(v=>v._id))}
/>

</th>

<th className="p-4">Vendor</th>
<th className="p-4">Company</th>
<th className="p-4">Email</th>
<th className="p-4">Phone</th>
<th className="p-4">Actions</th>

</tr>

</thead>

<tbody>

{paginated.map(vendor=>(

<tr key={vendor._id} className="border-t border-gray-300 hover:bg-gray-50">

<td className="p-4">

<input
type="checkbox"
checked={selected.includes(vendor._id)}
onChange={()=>toggleSelect(vendor._id)}
/>

</td>

<td className="p-4 font-medium text-sm sm:text-base">{vendor.name}</td>
<td className="p-4">{vendor.companyName}</td>
<td className="p-4 break-all">{vendor.email}</td>
<td className="p-4">{vendor.phone}</td>

<td className="p-4">

<div className="flex flex-wrap gap-2">

<button
onClick={()=>{
setEditingVendor(vendor);
setForm(vendor);
}}
className="bg-indigo-500 text-white px-3 py-1 rounded w-full sm:w-auto"
>
Edit
</button>

<button
onClick={()=>setDeleteVendor(vendor)}
className="bg-rose-500 text-white px-3 py-1 rounded w-full sm:w-auto"
>
Delete
</button>

</div>

</td>

</tr>

))}

</tbody>

</table>

</div>

</div>


{/* PAGINATION */}

<div className="flex flex-col sm:flex-row justify-center items-center gap-3 mt-6">

<button
disabled={page===1}
onClick={()=>setPage(page-1)}
className="px-4 py-2 bg-gray-200 rounded w-full sm:w-auto"
>
Prev
</button>

<span className="px-4 py-2">
{page} / {totalPages}
</span>

<button
disabled={page===totalPages}
onClick={()=>setPage(page+1)}
className="px-4 py-2 bg-gray-200 rounded w-full sm:w-auto"
>
Next
</button>

</div>



{/* DELETE MODAL */}

{deleteVendor && (

<div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4">

<div className="bg-white p-6 rounded-xl w-full max-w-sm">

<h2 className="text-lg font-semibold mb-4">
Delete Vendor
</h2>

<p className="mb-6">
Are you sure you want to delete {deleteVendor.name}?
</p>

<div className="flex flex-col sm:flex-row justify-end gap-3">

<button
onClick={()=>setDeleteVendor(null)}
className="px-4 py-2 bg-gray-200 rounded w-full sm:w-auto"
>
Cancel
</button>

<button
onClick={confirmDelete}
className="px-4 py-2 bg-rose-600 text-white rounded w-full sm:w-auto"
>
Delete
</button>

</div>

</div>

</div>

)}



{/* BULK DELETE MODAL */}

{deleteMany && (

<div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4">

<div className="bg-white p-6 rounded-xl w-full max-w-sm">

<h2 className="text-lg font-semibold mb-4">
Delete Selected Vendors
</h2>

<p className="mb-6">
Delete {selected.length} selected vendors?
</p>

<div className="flex flex-col sm:flex-row justify-end gap-3">

<button
onClick={()=>setDeleteMany(false)}
className="px-4 py-2 bg-gray-200 rounded w-full sm:w-auto"
>
Cancel
</button>

<button
onClick={confirmBulkDelete}
className="px-4 py-2 bg-rose-600 text-white rounded w-full sm:w-auto"
>
Delete
</button>

</div>

</div>

</div>

)}

</div>

</div>

  );
}