import React, { useEffect, useState } from "react";
import ProductCard from "../components/ProductCard";

const DUMMY_PRODUCTS = [
  { id: 1, name: "Dream Hunter 1", price: 35, image: "/img/tshirt1.jpg", stock: 8 },
  { id: 2, name: "Dream Hunter 2", price: 35, image: "/img/tshirt2.jpg", stock: 2 },
  { id: 3, name: "Dream Hunter 3", price: 35, image: "/img/tshirt3.jpg", stock: 5 },
  { id: 4, name: "Renora Classic", price: 30, image: "/img/tshirt4.jpg", stock: 10 },
  { id: 5, name: "Renora Neon", price: 40, image: "/img/tshirt5.jpg", stock: 1 },
  { id: 6, name: "Minimal Tee", price: 28, image: "/img/tshirt6.jpg", stock: 12 }
];

export default function Shop() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    // simulate loading from backend
    setTimeout(() => setProducts(DUMMY_PRODUCTS), 300);
  }, []);

  return (
    <div className="bg-white pt-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-6 text-gray-900">Shop</h1>

        {/* Search + Filter */}
        <div className="mb-6 flex flex-wrap gap-3">
          <input
            placeholder="Search products..."
            className="px-4 py-2 border rounded-md w-full md:w-64"
          />
          <select className="px-4 py-2 border rounded-md">
            <option value="">All sizes</option>
            <option value="s">S</option>
            <option value="m">M</option>
            <option value="l">L</option>
          </select>
        </div>

        {/* Product Grid */}
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-8">
          {products.length === 0 ? (
            <p className="text-gray-600">Loading products…</p>
          ) : (
            products.map((p) => <ProductCard key={p.id} product={p} />)
          )}
        </div>
      </div>
    </div>
  );
}
