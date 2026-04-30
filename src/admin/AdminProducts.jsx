import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [drop, setDrop] = useState("");
  const [categories, setCategories] = useState([]);
  const [drops, setDrops] = useState([]);

  useEffect(() => {
    fetchFilters();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [search, category, drop]);

  const token = localStorage.getItem("token");

  const fetchProducts = async () => {
    try {
      const res = await axios.get(
        `http://127.0.0.1:8000/api/admin/products?search=${search}&category_id=${category}&drop_id=${drop}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setProducts(res.data);
    } catch (err) {
      console.error("Products error:", err);
    }
  };

  const fetchFilters = async () => {
    try {
      const [catRes, dropRes] = await Promise.all([
        axios.get("http://127.0.0.1:8000/api/categories"),
        axios.get("http://127.0.0.1:8000/api/drops"),
      ]);

      setCategories(catRes.data);
      setDrops(dropRes.data);
    } catch (err) {
      console.error("Filter error:", err);
    }
  };

  const getImageUrl = (p) => {
    if (!p.images || p.images.length === 0) return null;
    return `http://127.0.0.1:8000/storage/${p.images[0].image_path}`;
  };

  const getStock = (p) => {
    if (!p.sizes) return 0;
    return p.sizes.reduce((sum, s) => sum + s.stock, 0);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;

    try {
      await axios.delete(
        `http://127.0.0.1:8000/api/admin/products/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Product deleted");
      fetchProducts();
    } catch (error) {
      console.error("Delete error:", error);
      alert("Delete failed");
    }
  };

  return (
    <div className="p-6">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Products</h1>

        <Link
          to="/admin/products/create"
          className="bg-black text-white px-5 py-2 rounded-lg hover:bg-gray-800"
        >
          + Add Product
        </Link>
      </div>

      {/* 🔥 FILTER BAR */}
      <div className="bg-white p-4 rounded-2xl shadow mb-6 flex flex-col md:flex-row gap-4">
        {/* SEARCH */}
        <input
          type="text"
          placeholder="Search product..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border rounded-xl px-4 py-2 w-full md:w-1/3"
        />

        {/* CATEGORY */}
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="border rounded-xl px-4 py-2"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        {/* DROP */}
        <select
          value={drop}
          onChange={(e) => setDrop(e.target.value)}
          className="border rounded-xl px-4 py-2"
        >
          <option value="">All Drops</option>
          {drops.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-2xl shadow border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="p-4">ID</th>
              <th>Image</th>
              <th>Name</th>
              <th>Category</th>
              <th>Drop</th>
              <th>Price</th>
              <th>Stock</th>
              <th className="text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {products.map((p) => {
              const imageUrl = getImageUrl(p);
              const stock = getStock(p);

              return (
                <tr key={p.id} className="border-t hover:bg-gray-50">
                  <td className="p-4">{p.id}</td>

                  <td>
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={p.name}
                        className="w-14 h-14 object-cover rounded"
                      />
                    ) : (
                      "No Image"
                    )}
                  </td>

                  <td className="font-medium">{p.name}</td>
                  <td>{p.category?.name || "-"}</td>
                  <td>{p.drop?.name || "-"}</td>
                  <td>LKR {p.price}</td>

                  <td>
                    {stock < 5 ? (
                      <span className="text-red-600 font-semibold">
                        Low ({stock})
                      </span>
                    ) : (
                      stock
                    )}
                  </td>

                  <td className="text-center space-x-2">
                    <Link
                      to={`/admin/products/edit/${p.id}`}
                      className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
                    >
                      Edit
                    </Link>

                    <button
                      onClick={() => handleDelete(p.id)}
                      className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {products.length === 0 && (
          <div className="p-6 text-center text-gray-500">
            No products found
          </div>
        )}
      </div>
    </div>
  );
}