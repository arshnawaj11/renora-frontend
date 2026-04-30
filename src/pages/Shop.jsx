import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import ProductCard from "../components/ProductCard";

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/api/products")
      .then((response) => {
        const formattedProducts = response.data.map((product) => {
          const hasSale =
            product.sale_price &&
            Number(product.sale_price) < Number(product.price);

          return {
            id: product.id,
            name: product.name,
            price: hasSale ? Number(product.sale_price) : Number(product.price),
            oldPrice: hasSale ? Number(product.price) : null,
            images: product.images || [],
            main_image: product.main_image || null,
            stock: (product.sizes || []).reduce(
              (total, s) => total + Number(s.stock || 0),
              0
            ),
            sizes: product.sizes || [],
            category: product.category?.name || "",
            drop: product.drop?.name || "",
            description: product.description || "",
          };
        });

        setProducts(formattedProducts);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching products:", err);
        setLoading(false);
      });
  }, []);

  const categories = useMemo(() => {
    return [...new Set(products.map((p) => p.category).filter(Boolean))].sort();
  }, [products]);

  const filteredProducts = useMemo(() => {
    let filtered = products.filter((p) => {
      const searchMatch =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.category.toLowerCase().includes(search.toLowerCase()) ||
        p.drop.toLowerCase().includes(search.toLowerCase());

      const sizeMatch =
        selectedSize === "" ||
        p.sizes.some(
          (s) =>
            s.size?.toLowerCase() === selectedSize.toLowerCase() &&
            Number(s.stock) > 0
        );

      const categoryMatch =
        selectedCategory === "" || p.category === selectedCategory;

      return searchMatch && sizeMatch && categoryMatch;
    });

    if (sortBy === "price-low") filtered.sort((a, b) => a.price - b.price);
    if (sortBy === "price-high") filtered.sort((a, b) => b.price - a.price);
    if (sortBy === "name-az") filtered.sort((a, b) => a.name.localeCompare(b.name));

    return filtered;
  }, [products, search, selectedSize, selectedCategory, sortBy]);

  const clearFilters = () => {
    setSearch("");
    setSelectedSize("");
    setSelectedCategory("");
    setSortBy("default");
  };

  return (
    <div className="min-h-screen bg-[#f6f6f6] pt-20">
      <div className="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        {/* HEADER */}
        <div className="rounded-[28px] bg-white border border-gray-200 px-5 py-6 sm:px-8 sm:py-8 shadow-sm mb-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gray-500 mb-3">
                Renora Collection
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-gray-900">
                Shop All Products
              </h1>
              <p className="mt-3 max-w-2xl text-sm sm:text-base text-gray-600 leading-relaxed">
                Discover premium streetwear designed for identity, comfort, and
                everyday confidence.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-full bg-[#f3f3f3] px-4 py-2 text-sm text-gray-600">
                {loading
                  ? "Loading..."
                  : `${filteredProducts.length} product${
                      filteredProducts.length !== 1 ? "s" : ""
                    }`}
              </div>
            </div>
          </div>
        </div>

        {/* MOBILE FILTER BAR */}
        <div className="xl:hidden rounded-[24px] bg-white border border-gray-200 p-4 sm:p-5 shadow-sm mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#62ff1f] focus:ring-2 focus:ring-[#62ff1f]/20"
            />

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#62ff1f] focus:ring-2 focus:ring-[#62ff1f]/20"
            >
              <option value="">All categories</option>
              {categories.map((c, i) => (
                <option key={i} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={selectedSize}
              onChange={(e) => setSelectedSize(e.target.value)}
              className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#62ff1f] focus:ring-2 focus:ring-[#62ff1f]/20"
            >
              <option value="">All sizes</option>
              <option value="S">S</option>
              <option value="M">M</option>
              <option value="L">L</option>
              <option value="XL">XL</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#62ff1f] focus:ring-2 focus:ring-[#62ff1f]/20"
            >
              <option value="default">Default sort</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="name-az">Name: A to Z</option>
            </select>
          </div>

          <button
            onClick={clearFilters}
            className="mt-4 w-full rounded-2xl border border-gray-300 px-4 py-3 text-sm font-medium text-gray-700 hover:border-[#62ff1f] hover:text-[#62ff1f] transition"
          >
            Clear Filters
          </button>
        </div>

        {/* DESKTOP LAYOUT */}
        <div className="grid grid-cols-1 xl:grid-cols-[280px_1fr] gap-6 lg:gap-8 items-start">
          {/* LEFT SIDEBAR */}
          <aside className="hidden xl:block">
            <div className="sticky top-24 rounded-[28px] bg-white border border-gray-200 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-xl font-semibold text-gray-900">Filters</h2>
                <button
                  onClick={clearFilters}
                  className="text-sm font-medium text-gray-500 hover:text-[#62ff1f] transition"
                >
                  Clear
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Search
                  </label>
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search products..."
                    className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#62ff1f] focus:ring-2 focus:ring-[#62ff1f]/20"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Category
                  </label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#62ff1f] focus:ring-2 focus:ring-[#62ff1f]/20"
                  >
                    <option value="">All categories</option>
                    {categories.map((c, i) => (
                      <option key={i} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Size
                  </label>
                  <select
                    value={selectedSize}
                    onChange={(e) => setSelectedSize(e.target.value)}
                    className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#62ff1f] focus:ring-2 focus:ring-[#62ff1f]/20"
                  >
                    <option value="">All sizes</option>
                    <option value="S">S</option>
                    <option value="M">M</option>
                    <option value="L">L</option>
                    <option value="XL">XL</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Sort
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#62ff1f] focus:ring-2 focus:ring-[#62ff1f]/20"
                  >
                    <option value="default">Default sort</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="name-az">Name: A to Z</option>
                  </select>
                </div>
              </div>

              <div className="mt-6 border-t border-gray-100 pt-4">
                <p className="text-sm font-medium text-gray-500 mb-3">
                  Active Filters
                </p>

                <div className="flex flex-wrap gap-2">
                  {search && (
                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700">
                      Search: {search}
                    </span>
                  )}
                  {selectedCategory && (
                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700">
                      Category: {selectedCategory}
                    </span>
                  )}
                  {selectedSize && (
                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700">
                      Size: {selectedSize}
                    </span>
                  )}
                  {!search && !selectedCategory && !selectedSize && (
                    <span className="text-xs text-gray-400">
                      No filters selected
                    </span>
                  )}
                </div>
              </div>
            </div>
          </aside>

          {/* RIGHT CONTENT */}
          <section>
            {loading ? (
              <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center text-gray-500 shadow-sm">
                Loading products...
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  No products found
                </h3>
                <p className="text-gray-500 mb-4">
                  Try changing filters or search
                </p>

                <button
                  onClick={clearFilters}
                  className="bg-[#62ff1f] px-5 py-2 rounded-full font-semibold hover:bg-black hover:text-[#62ff1f] transition"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div
                className="grid 
                  grid-cols-2 
                  sm:grid-cols-2 
                  md:grid-cols-3 
                  lg:grid-cols-3 
                  xl:grid-cols-4 
                  gap-4 sm:gap-5"
              >
                {filteredProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}