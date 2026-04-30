import React from "react";
import { useWishlist } from "../context/WishlistContext";
import { Link } from "react-router-dom";

export default function Wishlist() {
  const { wishlist, removeFromWishlist } = useWishlist();

  if (wishlist.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] text-center">
        <h2 className="text-2xl font-semibold mb-4 text-gray-800">
          Your Wishlist is Empty 💔
        </h2>
        <Link
          to="/shop"
          className="bg-[#62ff1f] text-black px-6 py-2 rounded-full font-semibold hover:shadow-[0_0_15px_#62ff1f] transition-all duration-300"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h2 className="text-3xl font-bold mb-8 text-center text-gray-900">
        ❤️ Your Wishlist
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {wishlist.map((product) => (
          <div
            key={product.id}
            className="bg-white rounded-2xl shadow-md p-4 hover:shadow-[0_0_20px_#62ff1f40] transition-all duration-300 relative"
          >
            <img
              src={product.image}
              alt={product.name}
              className="rounded-xl h-56 w-full object-cover mb-4"
            />

            <h3 className="font-semibold text-gray-900">{product.name}</h3>

            <p className="text-gray-700 mb-2">${product.price.toFixed(2)}</p>

            {product.stock <= 3 ? (
              <p className="text-sm font-medium text-[#62ff1f] mb-3">
                ⚡ Only {product.stock} left
              </p>
            ) : (
              <p className="text-sm text-gray-500 mb-3">In stock</p>
            )}

            <div className="flex justify-between items-center">
              <Link
                to={`/product/${product.id}`}
                className="text-sm font-medium text-[#62ff1f] hover:underline"
              >
                View Product
              </Link>

              <button
                onClick={() => removeFromWishlist(product.id)}
                className="text-sm text-red-500 hover:text-red-700"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}