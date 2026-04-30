import React, { useEffect, useState } from "react";
import axios from "axios";

export default function AdminDrops() {
  const [drops, setDrops] = useState([]);
  const [form, setForm] = useState({
    name: "",
    description: "",
    launch_date: "",
    status: true,
  });

  const [editingId, setEditingId] = useState(null);

  const token = localStorage.getItem("renoraToken");

  const fetchDrops = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/admin/drops", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setDrops(res.data);
    } catch (err) {
      console.error("Error fetching drops", err);
    }
  };

  useEffect(() => {
    fetchDrops();
  }, []);

  const resetForm = () => {
    setForm({
      name: "",
      description: "",
      launch_date: "",
      status: true,
    });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await axios.put(
          `http://127.0.0.1:8000/api/admin/drops/${editingId}`,
          form,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
      } else {
        await axios.post("http://127.0.0.1:8000/api/admin/drops", form, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      }

      resetForm();
      fetchDrops();
    } catch (err) {
      console.error("Error saving drop", err);
    }
  };

  const handleEdit = (drop) => {
    setEditingId(drop.id);
    setForm({
      name: drop.name || "",
      description: drop.description || "",
      launch_date: drop.launch_date || "",
      status: !!drop.status,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteDrop = async (id) => {
    if (!window.confirm("Delete this drop?")) return;

    try {
      await axios.delete(`http://127.0.0.1:8000/api/admin/drops/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (editingId === id) {
        resetForm();
      }

      fetchDrops();
    } catch (err) {
      console.error("Error deleting drop", err);
    }
  };

  const toggleStatus = async (drop) => {
    try {
      await axios.put(
        `http://127.0.0.1:8000/api/admin/drops/${drop.id}`,
        {
          name: drop.name,
          description: drop.description,
          launch_date: drop.launch_date,
          status: !drop.status,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      fetchDrops();
    } catch (err) {
      console.error("Error updating status", err);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Manage Drops</h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-2xl shadow mb-8 border"
      >
        <h2 className="text-xl font-semibold mb-4">
          {editingId ? "Edit Drop" : "Add New Drop"}
        </h2>

        <input
          type="text"
          placeholder="Drop Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full border p-3 rounded mb-3"
          required
        />

        <textarea
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full border p-3 rounded mb-3"
          rows="4"
        />

        <input
          type="date"
          value={form.launch_date}
          onChange={(e) => setForm({ ...form, launch_date: e.target.value })}
          className="w-full border p-3 rounded mb-3"
        />

        <select
          value={form.status ? "true" : "false"}
          onChange={(e) =>
            setForm({ ...form, status: e.target.value === "true" })
          }
          className="w-full border p-3 rounded mb-4"
        >
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>

        <div className="flex gap-3">
          <button className="bg-black text-white px-6 py-2 rounded hover:bg-[#62ff1f] hover:text-black transition">
            {editingId ? "Update Drop" : "Add Drop"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="bg-gray-200 text-black px-6 py-2 rounded hover:bg-gray-300 transition"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="bg-white p-6 rounded-2xl shadow border">
        <h2 className="text-xl font-semibold mb-4">All Drops</h2>

        <div className="overflow-x-auto">
          <table className="w-full border">
            <thead>
              <tr className="bg-gray-100 text-left">
                <th className="p-3">Name</th>
                <th className="p-3">Description</th>
                <th className="p-3">Launch Date</th>
                <th className="p-3">Status</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>

            <tbody>
              {drops.map((drop) => (
                <tr key={drop.id} className="border-t">
                  <td className="p-3 font-medium">{drop.name}</td>

                  <td className="p-3 max-w-xs truncate">
                    {drop.description || "No description"}
                  </td>

                  <td className="p-3">{drop.launch_date || "N/A"}</td>

                  <td className="p-3">
                    <button
                      onClick={() => toggleStatus(drop)}
                      className={`px-3 py-1 rounded text-sm font-medium ${
                        drop.status
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {drop.status ? "Active" : "Inactive"}
                    </button>
                  </td>

                  <td className="p-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(drop)}
                        className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => deleteDrop(drop.id)}
                        className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {drops.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center p-4">
                    No drops found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}