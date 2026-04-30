import React, { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: "", status: true });
  const [editingId, setEditingId] = useState(null);

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await axios.get(
        "http://127.0.0.1:8000/api/admin/categories",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setCategories(res.data);
    } catch {
      toast.error("Failed to load categories");
    }
  };

  const handleSubmit = async () => {
    try {
      if (!form.name.trim()) {
        return toast.error("Name required");
      }

      if (editingId) {
        await axios.put(
          `http://127.0.0.1:8000/api/admin/categories/${editingId}`,
          form,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success("Category updated");
      } else {
        await axios.post(
          "http://127.0.0.1:8000/api/admin/categories",
          form,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success("Category created");
      }

      setForm({ name: "", status: true });
      setEditingId(null);
      fetchCategories();
    } catch {
      toast.error("Action failed");
    }
  };

  const handleEdit = (cat) => {
    setForm({ name: cat.name, status: cat.status });
    setEditingId(cat.id);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this category?")) return;

    try {
      await axios.delete(
        `http://127.0.0.1:8000/api/admin/categories/${id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Deleted");
      fetchCategories();
    } catch {
      toast.error("Delete failed");
    }
  };

  return (
    <div className="p-6 md:p-8 bg-[#f8f9fb] min-h-screen">
      <h1 className="text-3xl font-bold mb-6">Categories</h1>

      {/* Add / Edit */}
      <div className="bg-white p-5 rounded-2xl border shadow-sm mb-6">
        <h2 className="text-lg font-semibold mb-4">
          {editingId ? "Edit Category" : "Add Category"}
        </h2>

        <div className="flex gap-3 flex-wrap">
          <input
            type="text"
            placeholder="Category name"
            value={form.name}
            onChange={(e) =>
              setForm({ ...form, name: e.target.value })
            }
            className="h-11 px-4 border rounded-xl w-64"
          />

          <select
            value={form.status}
            onChange={(e) =>
              setForm({ ...form, status: e.target.value === "true" })
            }
            className="h-11 px-4 border rounded-xl"
          >
            <option value={true}>Active</option>
            <option value={false}>Inactive</option>
          </select>

          <button
            onClick={handleSubmit}
            className="bg-black text-white px-5 rounded-xl h-11"
          >
            {editingId ? "Update" : "Add"}
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
            <tr>
              <th className="p-4 text-left">ID</th>
              <th className="p-4 text-left">Name</th>
              <th className="p-4 text-left">Status</th>
              <th className="p-4 text-left">Action</th>
            </tr>
          </thead>

          <tbody>
            {categories.map((cat) => (
              <tr
                key={cat.id}
                className="border-t hover:bg-gray-50"
              >
                <td className="p-4 font-semibold">#{cat.id}</td>

                <td className="p-4">{cat.name}</td>

                <td className="p-4">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      cat.status
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-200 text-gray-600"
                    }`}
                  >
                    {cat.status ? "Active" : "Inactive"}
                  </span>
                </td>

                <td className="p-4 flex gap-2">
                  <button
                    onClick={() => handleEdit(cat)}
                    className="px-3 py-1 bg-blue-500 text-white rounded-lg text-xs"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(cat.id)}
                    className="px-3 py-1 bg-red-500 text-white rounded-lg text-xs"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {categories.length === 0 && (
          <div className="p-6 text-center text-gray-500">
            No categories found
          </div>
        )}
      </div>
    </div>
  );
}