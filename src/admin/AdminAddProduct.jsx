import React, { useEffect, useState } from "react";
import axios from "axios";

export default function AdminAddProduct() {
  const [categories, setCategories] = useState([]);
  const [drops, setDrops] = useState([]);
  const [sizeGuideGroups, setSizeGuideGroups] = useState([]);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    sale_price: "",
    category_id: "",
    drop_id: "",
    size_guide_group_id: "",
    status: 1,
    featured: 0,
  });

  const [images, setImages] = useState([]);
  const [previewImages, setPreviewImages] = useState([]);
  const [sizes, setSizes] = useState([{ size: "", stock: 0 }]);
  const [colors, setColors] = useState([""]);

  useEffect(() => {
    fetchCategories();
    fetchDrops();
    fetchSizeGuides();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/categories");
      setCategories(res.data);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const fetchDrops = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/drops");
      setDrops(res.data);
    } catch (error) {
      console.error("Error fetching drops:", error);
    }
  };

  const fetchSizeGuides = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/size-guide-groups");
      setSizeGuideGroups(res.data || []);
    } catch (error) {
      console.error("Error fetching size guides:", error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]:
        name === "status" || name === "featured" ? Number(value) : value,
    }));
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const newImages = [...images, ...files];
    const newPreviews = files.map((file) => URL.createObjectURL(file));

    setImages(newImages);
    setPreviewImages((prev) => [...prev, ...newPreviews]);
  };

  const removeImage = (index) => {
    setImages(images.filter((_, i) => i !== index));
    setPreviewImages(previewImages.filter((_, i) => i !== index));
  };

  const handleSizeChange = (index, field, value) => {
    const updated = [...sizes];
    updated[index][field] = value;
    setSizes(updated);
  };

  const addSize = () => setSizes([...sizes, { size: "", stock: 0 }]);

  const removeSize = (index) => {
    setSizes(sizes.filter((_, i) => i !== index));
  };

  const handleColorChange = (index, value) => {
    const updated = [...colors];
    updated[index] = value;
    setColors(updated);
  };

  const addColor = () => setColors([...colors, ""]);

  const removeColor = (index) => {
    setColors(colors.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token =
        localStorage.getItem("renoraToken") || localStorage.getItem("token");

      const formData = new FormData();

      Object.keys(form).forEach((key) => {
        if (form[key] !== "" && form[key] !== null && form[key] !== undefined) {
          formData.append(key, form[key]);
        }
      });

      images.forEach((img) => {
        formData.append("images[]", img);
      });

      sizes.forEach((item, index) => {
        if (item.size) {
          formData.append(`sizes[${index}][size]`, item.size);
          formData.append(`sizes[${index}][stock]`, item.stock);
        }
      });

      colors.forEach((color, index) => {
        if (color) {
          formData.append(`colors[${index}]`, color);
        }
      });

      await axios.post("http://127.0.0.1:8000/api/admin/products", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
          "Content-Type": "multipart/form-data",
        },
      });

      alert("✅ Product created!");

      setForm({
        name: "",
        description: "",
        price: "",
        sale_price: "",
        category_id: "",
        drop_id: "",
        size_guide_group_id: "",
        status: 1,
        featured: 0,
      });

      setImages([]);
      setPreviewImages([]);
      setSizes([{ size: "", stock: 0 }]);
      setColors([""]);
    } catch (error) {
      console.error("Create product error:", error);
      console.log("Response data:", error.response?.data);

      const backendMessage =
        error.response?.data?.message || "Error creating product";

      const validationErrors = error.response?.data?.errors
        ? JSON.stringify(error.response.data.errors, null, 2)
        : "";

      alert(
        validationErrors
          ? `${backendMessage}\n\n${validationErrors}`
          : backendMessage
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-5xl bg-white rounded-2xl shadow-xl p-6 md:p-8">
      <h1 className="text-3xl font-bold mb-6">Add Product</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <input
          name="name"
          placeholder="Product Name"
          value={form.name}
          onChange={handleChange}
          className="w-full p-3 border rounded-lg"
        />

        <textarea
          name="description"
          placeholder="Description"
          value={form.description}
          onChange={handleChange}
          className="w-full p-3 border rounded-lg"
        />

        <div className="grid md:grid-cols-2 gap-4">
          <input
            name="price"
            type="number"
            placeholder="Price"
            value={form.price}
            onChange={handleChange}
            className="p-3 border rounded-lg"
          />
          <input
            name="sale_price"
            type="number"
            placeholder="Sale Price"
            value={form.sale_price}
            onChange={handleChange}
            className="p-3 border rounded-lg"
          />
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <select
            name="category_id"
            value={form.category_id}
            onChange={handleChange}
            className="p-3 border rounded-lg"
          >
            <option value="">Select Category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            name="drop_id"
            value={form.drop_id}
            onChange={handleChange}
            className="p-3 border rounded-lg"
          >
            <option value="">Select Drop</option>
            {drops.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            name="size_guide_group_id"
            value={form.size_guide_group_id}
            onChange={handleChange}
            className="p-3 border rounded-lg"
          >
            <option value="">Select Size Guide</option>
            {sizeGuideGroups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            className="p-3 border rounded-lg"
          >
            <option value={1}>Active</option>
            <option value={0}>Inactive</option>
          </select>

          <select
            name="featured"
            value={form.featured}
            onChange={handleChange}
            className="p-3 border rounded-lg"
          >
            <option value={0}>Normal</option>
            <option value={1}>Featured</option>
          </select>
        </div>

        <div>
          <label className="font-semibold">Upload Images</label>

          <input
            type="file"
            multiple
            onChange={handleImageChange}
            className="mt-2"
            accept="image/*"
          />

          <div className="flex gap-3 mt-4 flex-wrap">
            {previewImages.map((img, i) => (
              <div key={i} className="relative">
                <img
                  src={img}
                  alt={`Preview ${i + 1}`}
                  className="w-24 h-24 object-cover rounded-xl border"
                />
                <button
                  type="button"
                  onClick={() => removeImage(i)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full px-2 text-xs"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="font-semibold mb-2">Colors</h2>
          {colors.map((c, i) => (
            <div key={i} className="flex gap-3 mb-2">
              <input
                value={c}
                onChange={(e) => handleColorChange(i, e.target.value)}
                className="p-3 border rounded-lg w-full"
                placeholder="Color name"
              />
              <button
                onClick={() => removeColor(i)}
                type="button"
                className="bg-red-500 text-white px-3 rounded"
              >
                X
              </button>
            </div>
          ))}
          <button
            onClick={addColor}
            type="button"
            className="bg-gray-200 px-4 py-2 rounded"
          >
            + Add Color
          </button>
        </div>

        <div>
          <h2 className="font-semibold mb-2">Sizes</h2>
          {sizes.map((s, i) => (
            <div key={i} className="grid md:grid-cols-3 gap-3 mb-3">
              <input
                value={s.size}
                onChange={(e) => handleSizeChange(i, "size", e.target.value)}
                className="p-3 border rounded-lg"
                placeholder="Size"
              />
              <input
                type="number"
                value={s.stock}
                onChange={(e) => handleSizeChange(i, "stock", e.target.value)}
                className="p-3 border rounded-lg"
                placeholder="Stock"
              />
              <button
                type="button"
                onClick={() => removeSize(i)}
                className="bg-red-500 text-white rounded-lg"
              >
                Remove
              </button>
            </div>
          ))}
          <button
            onClick={addSize}
            type="button"
            className="bg-gray-200 px-4 py-2 rounded-lg"
          >
            + Add Size
          </button>
        </div>

        <button
          type="submit"
          className="w-full bg-black text-white py-3 rounded-lg font-semibold"
          disabled={loading}
        >
          {loading ? "Saving..." : "Create Product"}
        </button>
      </form>
    </div>
  );
}