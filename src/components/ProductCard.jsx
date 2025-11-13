import React from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { useWishlist } from "../context/WishlistContext";

export default function ProductCard({ product }) {
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

  const toggleWishlist = (e) => {
    e.preventDefault();
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  return (
    <div className="relative bg-white rounded-2xl shadow-md overflow-hidden group transition-all hover:shadow-[0_0_20px_#62ff1f50] hover:-translate-y-1">
      {/* Wishlist Icon */}
      <button
        onClick={toggleWishlist}
        className={`absolute top-3 right-3 z-20 p-2 rounded-full border backdrop-blur-md transition-all duration-300 ${
          isInWishlist(product.id)
            ? "bg-[#62ff1f] text-black border-[#62ff1f] shadow-[0_0_10px_#62ff1f]"
            : "bg-white/90 text-gray-700 hover:text-[#62ff1f] hover:border-[#62ff1f]"
        }`}
      >
        <Heart
          className={`w-5 h-5 transition-transform duration-200 ${
            isInWishlist(product.id) ? "scale-110" : "scale-100"
          }`}
        />
      </button>

      {/* Product Image */}
      <Link to={`/product/${product.id}`} className="block relative">
        <div className="w-full h-64 bg-gray-100 flex items-center justify-center overflow-hidden">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>
      </Link>

      {/* Product Info */}
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-900">{product.name}</h3>
        <div className="flex items-center justify-between mt-2">
          <p className="text-gray-700">${product.price.toFixed(2)}</p>
          {product.stock <= 3 ? (
            <span className="text-sm font-medium text-[#62ff1f]">
              ⚡ Only {product.stock} left
            </span>
          ) : (
            <span className="text-sm text-gray-500">In stock</span>
          )}
        </div>

        {/* View Details Button */}
        <Link
          to={`/product/${product.id}`}
          className="mt-4 block w-full text-center bg-black text-white py-2 rounded-lg hover:bg-[#62ff1f] hover:text-black transition duration-300"
        >
          View Details
        </Link>
      </div>
    </div>
  );
}
