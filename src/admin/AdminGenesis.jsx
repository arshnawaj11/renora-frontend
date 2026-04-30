import React, { useEffect, useState } from "react";
import axios from "axios";

export default function AdminGenesis() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: "",
    label: "",
    description: "",
    feature_1: "",
    feature_2: "",
    feature_3: "",
    button_1_text: "",
    button_1_link: "",
    button_2_text: "",
    button_2_link: "",
    sort_order: 0,
    is_active: 1,
  });

  const [files, setFiles] = useState({
    preview_image: null,
    main_image: null,
    sub_images: [],
  });

  const [editId, setEditId] = useState(null);

  const token = localStorage.getItem("renoraToken");

  const getMediaUrl = (path) => {
    if (!path) return "";
    const cleanPath = String(path).replace(/\\/g, "/");

    if (cleanPath.startsWith("blob:")) return cleanPath;
    if (cleanPath.startsWith("http://") || cleanPath.startsWith("https://")) {
      return cleanPath;
    }
    if (cleanPath.startsWith("/storage")) {
      return `http://127.0.0.1:8000${cleanPath}`;
    }
    return `http://127.0.0.1:8000/storage/${cleanPath}`;
  };

  const fetchItems = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/admin/genesis", {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });
      setItems(res.data);
    } catch (error) {
      console.error("Error fetching genesis items:", error);
      alert("Failed to load Genesis items");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const resetForm = () => {
    setForm({
      title: "",
      label: "",
      description: "",
      feature_1: "",
      feature_2: "",
      feature_3: "",
      button_1_text: "",
      button_1_link: "",
      button_2_text: "",
      button_2_link: "",
      sort_order: 0,
      is_active: 1,
    });

    setFiles({
      preview_image: null,
      main_image: null,
      sub_images: [],
    });

    setEditId(null);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? (checked ? 1 : 0) : value,
    }));
  };

  const handleFileChange = (e) => {
    const { name, files: selectedFiles } = e.target;

    if (name === "sub_images") {
      setFiles((prev) => ({
        ...prev,
        sub_images: Array.from(selectedFiles),
      }));
    } else {
      setFiles((prev) => ({
        ...prev,
        [name]: selectedFiles[0] || null,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      const formData = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        formData.append(key, value ?? "");
      });

      if (files.preview_image) {
        formData.append("preview_image", files.preview_image);
      }

      if (files.main_image) {
        formData.append("main_image", files.main_image);
      }

      files.sub_images.forEach((file) => {
        formData.append("sub_images[]", file);
      });

      const url = editId
        ? `http://127.0.0.1:8000/api/admin/genesis/${editId}`
        : "http://127.0.0.1:8000/api/admin/genesis";

      await axios.post(url, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
          "Content-Type": "multipart/form-data",
        },
      });

      alert(editId ? "Genesis item updated ✅" : "Genesis item created ✅");
      resetForm();
      fetchItems();
    } catch (error) {
      console.error("Error saving genesis item:", error);
      console.log(error.response?.data);
      alert("Failed to save Genesis item ❌");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setEditId(item.id);

    setForm({
      title: item.title || "",
      label: item.label || "",
      description: item.description || "",
      feature_1: item.feature_1 || "",
      feature_2: item.feature_2 || "",
      feature_3: item.feature_3 || "",
      button_1_text: item.button_1_text || "",
      button_1_link: item.button_1_link || "",
      button_2_text: item.button_2_text || "",
      button_2_link: item.button_2_link || "",
      sort_order: item.sort_order ?? 0,
      is_active: item.is_active ? 1 : 0,
    });

    setFiles({
      preview_image: null,
      main_image: null,
      sub_images: [],
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Delete this Genesis item?");
    if (!confirmDelete) return;

    try {
      await axios.delete(`http://127.0.0.1:8000/api/admin/genesis/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      alert("Deleted successfully ✅");
      fetchItems();
    } catch (error) {
      console.error("Delete error:", error);
      alert("Failed to delete ❌");
    }
  };

  const inputClass =
    "w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-[#62ff1f] focus:border-[#62ff1f]";
  const textareaClass =
    "w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-[#62ff1f] focus:border-[#62ff1f] min-h-[120px]";

  if (loading) {
    return <div className="p-6 text-lg font-semibold">Loading Genesis items...</div>;
  }

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          Genesis Manager
        </h1>
        <p className="text-gray-500 mt-2">
          Manage Genesis Room cards, images, buttons, and features.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl shadow border border-gray-200 p-5 sm:p-6 space-y-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Title</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Label</label>
            <input
              type="text"
              name="label"
              value={form.label}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2">Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              className={textareaClass}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Preview Image</label>
            <input
              type="file"
              name="preview_image"
              accept="image/*"
              onChange={handleFileChange}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Main Image</label>
            <input
              type="file"
              name="main_image"
              accept="image/*"
              onChange={handleFileChange}
              className={inputClass}
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2">Sub Images</label>
            <input
              type="file"
              name="sub_images"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Feature 1</label>
            <input
              type="text"
              name="feature_1"
              value={form.feature_1}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Feature 2</label>
            <input
              type="text"
              name="feature_2"
              value={form.feature_2}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Feature 3</label>
            <input
              type="text"
              name="feature_3"
              value={form.feature_3}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Button 1 Text</label>
            <input
              type="text"
              name="button_1_text"
              value={form.button_1_text}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Button 1 Link</label>
            <input
              type="text"
              name="button_1_link"
              value={form.button_1_link}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Button 2 Text</label>
            <input
              type="text"
              name="button_2_text"
              value={form.button_2_text}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Button 2 Link</label>
            <input
              type="text"
              name="button_2_link"
              value={form.button_2_link}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Sort Order</label>
            <input
              type="number"
              name="sort_order"
              value={form.sort_order}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div className="flex items-center gap-3 pt-8">
            <input
              type="checkbox"
              name="is_active"
              checked={form.is_active === 1}
              onChange={handleChange}
              className="w-5 h-5"
            />
            <label className="text-sm font-medium">Active</label>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 bg-[#62ff1f] text-black font-bold rounded-xl hover:bg-black hover:text-[#62ff1f] transition disabled:opacity-60"
          >
            {saving ? "Saving..." : editId ? "Update Genesis Item" : "Add Genesis Item"}
          </button>

          {editId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-6 py-3 border border-gray-300 rounded-xl font-medium hover:border-black transition"
            >
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      <div className="mt-10">
        <h2 className="text-xl font-bold mb-4">Existing Genesis Items</h2>

        {items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-6 text-gray-500">
            No Genesis items yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl shadow border border-gray-200 p-5"
              >
                <div className="flex gap-4">
                  <img
                    src={getMediaUrl(item.preview_image)}
                    alt={item.title}
                    className="w-28 h-28 rounded-xl object-cover border"
                  />

                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-900">
                      {item.title || "Untitled"}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">
                      {item.label || "No label"}
                    </p>
                    <p className="text-sm text-gray-600 mt-2 line-clamp-3">
                      {item.description || "No description"}
                    </p>

                    <div className="flex flex-wrap gap-2 mt-3 text-xs">
                      <span className="px-2 py-1 rounded-full bg-gray-100">
                        Order: {item.sort_order}
                      </span>
                      <span
                        className={`px-2 py-1 rounded-full ${
                          item.is_active
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {item.is_active ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 mt-5">
                  <button
                    onClick={() => handleEdit(item)}
                    className="px-4 py-2 rounded-lg bg-black text-white hover:opacity-90"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(item.id)}
                    className="px-4 py-2 rounded-lg bg-red-500 text-white hover:opacity-90"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}