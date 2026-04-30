import React, { useEffect, useState } from "react";
import axios from "axios";

export default function AdminBestsellers() {
  const [products, setProducts] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    product_id: "",
    title: "",
    sort_order: 0,
    is_active: 1,
  });

  const [cardImage, setCardImage] = useState(null);
  const [hoverImage, setHoverImage] = useState(null);

  const [cardPreview, setCardPreview] = useState("");
  const [hoverPreview, setHoverPreview] = useState("");

  useEffect(() => {
    fetchProducts();
    fetchItems();
  }, []);

  const getMediaUrl = (path) => {
    if (!path) return "";
    const cleanPath = String(path).replace(/\\/g, "/");

    if (cleanPath.startsWith("http://") || cleanPath.startsWith("https://")) {
      return cleanPath;
    }

    return `http://127.0.0.1:8000/storage/${cleanPath}`;
  };

  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem("renoraToken");
      const res = await axios.get("http://127.0.0.1:8000/api/admin/products", {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });
      setProducts(res.data);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const fetchItems = async () => {
    try {
      const token = localStorage.getItem("renoraToken");
      const res = await axios.get("http://127.0.0.1:8000/api/admin/bestsellers", {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });
      setItems(res.data);
    } catch (error) {
      console.error("Error fetching bestseller items:", error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]:
        name === "sort_order" || name === "is_active"
          ? Number(value)
          : value,
    }));
  };

  const handleCardImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setCardImage(file);
    setCardPreview(URL.createObjectURL(file));
  };

  const handleHoverImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setHoverImage(file);
    setHoverPreview(URL.createObjectURL(file));
  };

  const resetForm = () => {
    setForm({
      product_id: "",
      title: "",
      sort_order: 0,
      is_active: 1,
    });
    setCardImage(null);
    setHoverImage(null);
    setCardPreview("");
    setHoverPreview("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem("renoraToken");
      const formData = new FormData();

      if (form.product_id) formData.append("product_id", form.product_id);
      formData.append("title", form.title);
      formData.append("sort_order", form.sort_order);
      formData.append("is_active", form.is_active ? 1 : 0);

      if (cardImage) formData.append("card_image", cardImage);
      if (hoverImage) formData.append("hover_image", hoverImage);

      await axios.post("http://127.0.0.1:8000/api/admin/bestsellers", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
          "Content-Type": "multipart/form-data",
        },
      });

      alert("✅ Best seller item created");
      resetForm();
      fetchItems();
    } catch (error) {
      console.error("Create bestseller error:", error);
      console.log(error.response?.data);
      alert(
        error.response?.data?.message
          ? `${error.response.data.message}\n${JSON.stringify(
              error.response?.data?.errors || {},
              null,
              2
            )}`
          : "❌ Error creating best seller item"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    const ok = window.confirm("Delete this best seller item?");
    if (!ok) return;

    try {
      const token = localStorage.getItem("renoraToken");
      await axios.delete(`http://127.0.0.1:8000/api/admin/bestsellers/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      alert("✅ Best seller item deleted");
      fetchItems();
    } catch (error) {
      console.error("Delete bestseller error:", error);
      alert("❌ Error deleting best seller item");
    }
  };

  return (
    <div className="w-full max-w-6xl bg-white rounded-2xl shadow-xl p-6 md:p-8">
      <h1 className="text-3xl font-bold mb-6">Best Sellers Manager</h1>

      {/* CREATE FORM */}
      <form onSubmit={handleSubmit} className="space-y-6 border rounded-2xl p-5 mb-10">
        <h2 className="text-xl font-semibold">Add Best Seller Card</h2>

        <div className="grid md:grid-cols-2 gap-4">
          <select
            name="product_id"
            value={form.product_id}
            onChange={handleChange}
            className="p-3 border rounded-lg"
          >
            <option value="">Select Product (optional)</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
          </select>

          <input
            type="text"
            name="title"
            placeholder="Custom Title"
            value={form.title}
            onChange={handleChange}
            className="p-3 border rounded-lg"
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <input
            type="number"
            name="sort_order"
            placeholder="Sort Order"
            value={form.sort_order}
            onChange={handleChange}
            className="p-3 border rounded-lg"
          />

          <select
            name="is_active"
            value={form.is_active}
            onChange={handleChange}
            className="p-3 border rounded-lg"
          >
            <option value={1}>Active</option>
            <option value={0}>Inactive</option>
          </select>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="block font-semibold mb-2">Card Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleCardImageChange}
              className="w-full"
            />
            {cardPreview && (
              <img
                src={cardPreview}
                alt="Card Preview"
                className="mt-3 w-40 h-48 object-cover rounded-xl border"
              />
            )}
          </div>

          <div>
            <label className="block font-semibold mb-2">Hover Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleHoverImageChange}
              className="w-full"
            />
            {hoverPreview && (
              <img
                src={hoverPreview}
                alt="Hover Preview"
                className="mt-3 w-40 h-48 object-cover rounded-xl border"
              />
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-black text-white px-6 py-3 rounded-lg font-semibold"
        >
          {loading ? "Saving..." : "Create Best Seller Card"}
        </button>
      </form>

      {/* ITEMS LIST */}
      <div>
        <h2 className="text-2xl font-semibold mb-4">Existing Best Seller Cards</h2>

        {items.length === 0 ? (
          <p className="text-gray-500">No best seller items yet.</p>
        ) : (
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {items.map((item) => (
              <div
                key={item.id}
                className="border rounded-2xl p-4 shadow-sm bg-gray-50"
              >
                <div className="flex gap-3 mb-4">
                  {item.card_image && (
                    <img
                      src={getMediaUrl(item.card_image)}
                      alt="Card"
                      className="w-24 h-28 object-cover rounded-lg border"
                    />
                  )}
                  {item.hover_image && (
                    <img
                      src={getMediaUrl(item.hover_image)}
                      alt="Hover"
                      className="w-24 h-28 object-cover rounded-lg border"
                    />
                  )}
                </div>

                <h3 className="text-lg font-bold">
                  {item.title || item.product?.name || "Untitled"}
                </h3>

                <p className="text-sm text-gray-500 mt-1">
                  Product: {item.product?.name || "No linked product"}
                </p>

                <p className="text-sm text-gray-500">
                  Order: {item.sort_order}
                </p>

                <p className="text-sm mt-1">
                  Status:{" "}
                  <span
                    className={`font-semibold ${
                      item.is_active ? "text-green-600" : "text-red-500"
                    }`}
                  >
                    {item.is_active ? "Active" : "Inactive"}
                  </span>
                </p>

                <button
                  onClick={() => handleDelete(item.id)}
                  className="mt-4 bg-red-500 text-white px-4 py-2 rounded-lg"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}