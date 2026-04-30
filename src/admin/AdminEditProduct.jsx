import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";

export default function AdminEditProduct() {
  const { id } = useParams();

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
  const [existingImages, setExistingImages] = useState([]);
  const [sizes, setSizes] = useState([{ size: "", stock: 0 }]);
  const [colors, setColors] = useState([""]);

  useEffect(() => {
    fetchCategories();
    fetchDrops();
    fetchSizeGuides();
    fetchProduct();
  }, []);

  const fetchCategories = async () => {
    const res = await axios.get("http://127.0.0.1:8000/api/categories");
    setCategories(res.data);
  };

  const fetchDrops = async () => {
    const res = await axios.get("http://127.0.0.1:8000/api/drops");
    setDrops(res.data);
  };

  const fetchSizeGuides = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/size-guide-groups");
      setSizeGuideGroups(res.data || []);
    } catch (error) {
      console.error("Error fetching size guides:", error);
    }
  };

  const fetchProduct = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        `http://127.0.0.1:8000/api/admin/products/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      const product = res.data.product;

      setForm({
        name: product.name || "",
        description: product.description || "",
        price: product.price || "",
        sale_price: product.sale_price || "",
        category_id: product.category_id || "",
        drop_id: product.drop_id || "",
        size_guide_group_id: product.size_guide_group_id || "",
        status: Number(product.status),
        featured: Number(product.is_featured ?? 0),
      });

      setSizes(
        product.sizes?.length
          ? product.sizes.map((s) => ({
              size: s.size,
              stock: s.stock,
            }))
          : [{ size: "", stock: 0 }]
      );

      setColors(
        product.colors?.length
          ? product.colors.map((c) => c.color || c.name || "")
          : [""]
      );

      setExistingImages(product.images || []);
    } catch (error) {
      console.error("Fetch product error:", error);
      alert("Failed to load product");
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

  const handleSizeChange = (index, field, value) => {
    const updated = [...sizes];
    updated[index][field] = field === "stock" ? Number(value) : value;
    setSizes(updated);
  };

  const addSize = () => {
    setSizes([...sizes, { size: "", stock: 0 }]);
  };

  const removeSize = (index) => {
    setSizes(sizes.filter((_, i) => i !== index));
  };

  const handleColorChange = (index, value) => {
    const updated = [...colors];
    updated[index] = value;
    setColors(updated);
  };

  const addColor = () => {
    setColors([...colors, ""]);
  };

  const removeColor = (index) => {
    setColors(colors.filter((_, i) => i !== index));
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files || []);
    const newImages = [...images, ...files];
    const newPreviews = files.map((file) => URL.createObjectURL(file));

    setImages(newImages);
    setPreviewImages([...previewImages, ...newPreviews]);
  };

  const removeNewImage = (index) => {
    setImages(images.filter((_, i) => i !== index));
    setPreviewImages(previewImages.filter((_, i) => i !== index));
  };

  const deleteImage = async (imageId) => {
    if (!window.confirm("Delete this image?")) return;

    try {
      const token = localStorage.getItem("token");

      await axios.delete(
        `http://127.0.0.1:8000/api/admin/product-image/${imageId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      fetchProduct();
    } catch (error) {
      console.error("Delete image error:", error.response?.data || error);
      alert("Failed to delete image");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();

      formData.append("name", form.name);
      formData.append("description", form.description);
      formData.append("price", form.price);
      formData.append("sale_price", form.sale_price || "");
      formData.append("category_id", form.category_id || "");
      formData.append("drop_id", form.drop_id || "");
      formData.append("size_guide_group_id", form.size_guide_group_id || "");
      formData.append("status", form.status);
      formData.append("featured", form.featured);

      images.forEach((img) => {
        formData.append("images[]", img);
      });

      sizes.forEach((item, index) => {
        formData.append(`sizes[${index}][size]`, item.size);
        formData.append(`sizes[${index}][stock]`, item.stock);
      });

      colors.forEach((color, index) => {
        formData.append(`colors[${index}]`, color);
      });

      const res = await axios.post(
        `http://127.0.0.1:8000/api/admin/products/${id}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      alert(res.data.message || "Product updated successfully");
      fetchProduct();
      setImages([]);
      setPreviewImages([]);
    } catch (error) {
      console.error("Update product error:", error.response?.data || error);
      alert(JSON.stringify(error.response?.data || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-100 min-h-screen p-8">
      <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-xl p-8">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">
          Edit Product
        </h1>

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

          <div className="grid grid-cols-2 gap-4">
            <input
              name="price"
              placeholder="Price"
              type="number"
              value={form.price}
              onChange={handleChange}
              className="p-3 border rounded-lg"
            />
            <input
              name="sale_price"
              placeholder="Sale Price"
              type="number"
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
              <option value="">Category</option>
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
              <option value="">Drop</option>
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

          <div className="grid grid-cols-2 gap-4">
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
            <label className="font-semibold text-gray-700">Existing Images</label>
            <div className="flex gap-3 mt-3 flex-wrap">
              {existingImages.length === 0 && (
                <p className="text-sm text-gray-500">No existing images</p>
              )}

              {existingImages.map((img) => (
                <div key={img.id} className="relative">
                  <img
                    src={`http://127.0.0.1:8000/storage/${img.image_path}`}
                    alt=""
                    className="w-24 h-24 object-cover rounded-lg border"
                  />
                  <button
                    type="button"
                    onClick={() => deleteImage(img.id)}
                    className="absolute top-1 right-1 bg-red-500 text-white text-xs px-2 rounded"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="font-semibold text-gray-700">Upload New Images</label>
            <input
              type="file"
              multiple
              onChange={handleImageChange}
              className="mt-2"
            />

            <div className="flex gap-3 mt-3 flex-wrap">
              {previewImages.map((img, i) => (
                <div key={i} className="relative">
                  <img
                    src={img}
                    alt=""
                    className="w-24 h-24 object-cover rounded-lg border"
                  />
                  <button
                    type="button"
                    onClick={() => removeNewImage(i)}
                    className="absolute top-1 right-1 bg-black text-white text-xs px-2 rounded"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-semibold text-lg mb-2">Colors</h2>

            {colors.map((c, i) => (
              <div key={i} className="flex gap-3 mb-2">
                <input
                  value={c}
                  placeholder="Color (Black, White...)"
                  onChange={(e) => handleColorChange(i, e.target.value)}
                  className="p-3 border rounded-lg w-full"
                />
                <button
                  type="button"
                  onClick={() => removeColor(i)}
                  className="bg-red-500 text-white px-3 rounded"
                >
                  X
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={addColor}
              className="bg-gray-200 px-4 py-2 rounded"
            >
              + Add Color
            </button>
          </div>

          <div>
            <h2 className="font-semibold text-lg mb-2">Sizes</h2>

            {sizes.map((s, i) => (
              <div key={i} className="flex gap-3 mb-3">
                <input
                  placeholder="Size"
                  value={s.size}
                  onChange={(e) =>
                    handleSizeChange(i, "size", e.target.value)
                  }
                  className="p-3 border rounded-lg w-1/2"
                />

                <input
                  type="number"
                  placeholder="Stock"
                  value={s.stock}
                  onChange={(e) =>
                    handleSizeChange(i, "stock", e.target.value)
                  }
                  className="p-3 border rounded-lg w-1/2"
                />

                <button
                  type="button"
                  onClick={() => removeSize(i)}
                  className="bg-red-500 text-white px-4 rounded-lg"
                >
                  X
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={addSize}
              className="bg-gray-200 px-4 py-2 rounded-lg"
            >
              + Add Size
            </button>
          </div>

          <button
            type="submit"
            className="w-full bg-black text-white py-3 rounded-lg font-semibold hover:bg-gray-800 transition"
            disabled={loading}
          >
            {loading ? "Updating..." : "Update Product"}
          </button>
        </form>
      </div>
    </div>
  );
}