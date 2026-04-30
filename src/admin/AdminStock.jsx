import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

export default function AdminStock() {
  const [products, setProducts] = useState([]);
  const [stockInputs, setStockInputs] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [expandedProductId, setExpandedProductId] = useState(null);
  const [highlightedSizeId, setHighlightedSizeId] = useState(null);

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchStock();
  }, []);

  const fetchStock = async () => {
    try {
      setLoading(true);

      const res = await axios.get("http://127.0.0.1:8000/api/admin/stock", {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      setProducts(res.data);

      const initialInputs = {};
      res.data.forEach((product) => {
        product.sizes?.forEach((size) => {
          initialInputs[size.id] = size.stock;
        });
      });
      setStockInputs(initialInputs);
    } catch (error) {
      console.error("Error fetching stock:", error);
      toast.error("Failed to load stock");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (sizeId, value) => {
    setStockInputs((prev) => ({
      ...prev,
      [sizeId]: value,
    }));
  };

  const updateStock = async (sizeId) => {
    try {
      await axios.put(
        `http://127.0.0.1:8000/api/admin/stock/${sizeId}`,
        {
          stock: Number(stockInputs[sizeId]),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      setHighlightedSizeId(sizeId);
      toast.success("Stock updated successfully");

      await fetchStock();

      setTimeout(() => {
        setHighlightedSizeId(null);
      }, 1800);
    } catch (error) {
      console.error("Error updating stock:", error);
      toast.error("Failed to update stock");
    }
  };

  const getStatusStyle = (stock) => {
    if (stock === 0) return "bg-red-100 text-red-700";
    if (stock <= 3) return "bg-yellow-100 text-yellow-700";
    return "bg-green-100 text-green-700";
  };

  const getStatusText = (stock) => {
    if (stock === 0) return "Out of Stock";
    if (stock <= 3) return "Low Stock";
    return "In Stock";
  };

  const productStatusMatch = (product) => {
    const sizes = product.sizes || [];

    if (statusFilter === "all") return true;
    if (statusFilter === "out") return sizes.some((s) => s.stock === 0);
    if (statusFilter === "low")
      return sizes.some((s) => s.stock > 0 && s.stock <= 3);
    if (statusFilter === "in") return sizes.some((s) => s.stock > 3);

    return true;
  };

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch = product.name
        .toLowerCase()
        .includes(search.toLowerCase());

      return matchesSearch && productStatusMatch(product);
    });
  }, [products, search, statusFilter]);

  const flatSizes = useMemo(() => {
    return products.flatMap((product) =>
      (product.sizes || []).map((size) => ({
        productId: product.id,
        sizeId: size.id,
        stock: size.stock,
      }))
    );
  }, [products]);

  const totalVariants = flatSizes.length;
  const outOfStockCount = flatSizes.filter((item) => item.stock === 0).length;
  const lowStockCount = flatSizes.filter(
    (item) => item.stock > 0 && item.stock <= 3
  ).length;

  if (loading) {
    return <div className="p-6 md:p-8 text-lg font-medium">Loading stock...</div>;
  }

  return (
    <div className="p-6 md:p-8 bg-[#f8f9fb] min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-black">Stock Management</h1>
        <p className="text-gray-500 mt-1">
          Search products, filter inventory, and update stock by size
        </p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <p className="text-sm text-gray-500 mb-2">Total Variants</p>
          <h2 className="text-3xl font-bold text-black">{totalVariants}</h2>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <p className="text-sm text-gray-500 mb-2">Low Stock</p>
          <h2 className="text-3xl font-bold text-yellow-600">{lowStockCount}</h2>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <p className="text-sm text-gray-500 mb-2">Out of Stock</p>
          <h2 className="text-3xl font-bold text-red-600">{outOfStockCount}</h2>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-5 mb-6">
        <div className="flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
          <div className="w-full lg:max-w-md">
            <input
              type="text"
              placeholder="Search by product name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-11 rounded-xl border border-gray-300 px-4 outline-none focus:ring-2 focus:ring-black"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setStatusFilter("all")}
              className={`px-4 py-2 rounded-xl border text-sm font-medium ${
                statusFilter === "all"
                  ? "bg-black text-white border-black"
                  : "bg-white text-gray-700 border-gray-300"
              }`}
            >
              All
            </button>

            <button
              onClick={() => setStatusFilter("in")}
              className={`px-4 py-2 rounded-xl border text-sm font-medium ${
                statusFilter === "in"
                  ? "bg-black text-white border-black"
                  : "bg-white text-gray-700 border-gray-300"
              }`}
            >
              In Stock
            </button>

            <button
              onClick={() => setStatusFilter("low")}
              className={`px-4 py-2 rounded-xl border text-sm font-medium ${
                statusFilter === "low"
                  ? "bg-black text-white border-black"
                  : "bg-white text-gray-700 border-gray-300"
              }`}
            >
              Low Stock
            </button>

            <button
              onClick={() => setStatusFilter("out")}
              className={`px-4 py-2 rounded-xl border text-sm font-medium ${
                statusFilter === "out"
                  ? "bg-black text-white border-black"
                  : "bg-white text-gray-700 border-gray-300"
              }`}
            >
              Out of Stock
            </button>
          </div>
        </div>
      </div>

      {/* Product inventory */}
      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-black">Inventory List</h2>
          <p className="text-sm text-gray-500 mt-1">
            Click a product row to view and update its size stock
          </p>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No products found</div>
        ) : (
          <div className="max-h-[620px] overflow-auto">
            <table className="w-full min-w-[1000px] border-separate border-spacing-0">
              <thead className="sticky top-0 z-10 bg-gray-50 text-gray-600 text-xs uppercase tracking-wide shadow-sm">
                <tr>
                  <th className="px-6 py-4 text-left font-semibold">Product</th>
                  <th className="px-6 py-4 text-left font-semibold">Sizes</th>
                  <th className="px-6 py-4 text-left font-semibold">Low Stock</th>
                  <th className="px-6 py-4 text-left font-semibold">Out of Stock</th>
                  <th className="px-6 py-4 text-left font-semibold">Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => {
                  const lowCount = (product.sizes || []).filter(
                    (s) => s.stock > 0 && s.stock <= 3
                  ).length;

                  const outCount = (product.sizes || []).filter(
                    (s) => s.stock === 0
                  ).length;

                  const isExpanded = expandedProductId === product.id;

                  return (
                    <React.Fragment key={product.id}>
                      <tr
                        onClick={() =>
                          setExpandedProductId(isExpanded ? null : product.id)
                        }
                        className="border-t border-gray-100 hover:bg-gray-50 transition cursor-pointer"
                      >
                        <td className="px-6 py-4 align-middle">
                          <div className="flex items-center gap-4 min-h-[72px]">
                            <img
                              src={
                                product.images?.[0]?.image_path
                                  ? `http://127.0.0.1:8000/storage/${product.images[0].image_path}`
                                  : "/img/tshirt1.jpg"
                              }
                              alt={product.name}
                              className="w-14 h-14 rounded-xl object-cover border border-gray-200 flex-shrink-0"
                            />

                            <div>
                              <p className="font-semibold text-black">
                                {product.name}
                              </p>
                              <p className="text-sm text-gray-500 mt-1">
                                Product ID: #{product.id}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4 align-middle">
                          <span className="font-medium text-gray-700">
                            {product.sizes?.length || 0} sizes
                          </span>
                        </td>

                        <td className="px-6 py-4 align-middle">
                          <span className="font-medium text-yellow-600">
                            {lowCount}
                          </span>
                        </td>

                        <td className="px-6 py-4 align-middle">
                          <span className="font-medium text-red-600">
                            {outCount}
                          </span>
                        </td>

                        <td className="px-6 py-4 align-middle">
                          <button
                            type="button"
                            className="px-4 py-2 rounded-xl bg-black text-white text-sm font-medium"
                          >
                            {isExpanded ? "Hide Sizes" : "View Sizes"}
                          </button>
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr>
                          <td colSpan="5" className="px-6 pb-6 bg-[#fcfcfc]">
                            <div className="rounded-2xl border border-gray-200 overflow-hidden mt-1">
                              <table className="w-full">
                                <thead className="bg-gray-50 text-gray-600 text-xs uppercase">
                                  <tr>
                                    <th className="px-5 py-4 text-left">Size</th>
                                    <th className="px-5 py-4 text-left">Current Stock</th>
                                    <th className="px-5 py-4 text-left">Status</th>
                                    <th className="px-5 py-4 text-left">Update</th>
                                  </tr>
                                </thead>

                                <tbody>
                                  {(product.sizes || []).map((size) => (
                                    <tr
                                      key={size.id}
                                      className={`border-t transition ${
                                        highlightedSizeId === size.id
                                          ? "bg-green-50"
                                          : "bg-white"
                                      }`}
                                    >
                                      <td className="px-5 py-4">
                                        <span className="inline-flex items-center justify-center h-10 min-w-[52px] px-4 rounded-xl bg-gray-100 text-gray-800 font-semibold">
                                          {size.size}
                                        </span>
                                      </td>

                                      <td className="px-5 py-4">
                                        <span className="font-semibold text-black">
                                          {size.stock}
                                        </span>
                                      </td>

                                      <td className="px-5 py-4">
                                        <span
                                          className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${getStatusStyle(
                                            size.stock
                                          )}`}
                                        >
                                          {getStatusText(size.stock)}
                                        </span>
                                      </td>

                                      <td className="px-5 py-4">
                                        <div className="flex items-center gap-3">
                                          <input
                                            type="number"
                                            min="0"
                                            value={stockInputs[size.id] ?? size.stock}
                                            onChange={(e) =>
                                              handleInputChange(size.id, e.target.value)
                                            }
                                            onClick={(e) => e.stopPropagation()}
                                            className="h-10 w-24 rounded-xl border border-gray-300 px-3 outline-none focus:ring-2 focus:ring-black"
                                          />

                                          <button
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              updateStock(size.id);
                                            }}
                                            className="h-10 px-4 rounded-xl bg-black text-white font-medium hover:bg-gray-800 transition whitespace-nowrap"
                                          >
                                            Save
                                          </button>
                                        </div>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}