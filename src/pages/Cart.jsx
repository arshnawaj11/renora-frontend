import React, { useContext } from "react";
import { motion } from "framer-motion";
import { CartContext } from "../context/CartContext";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast"; // ✅ react-hot-toast

export default function Cart() {
  const { cart, removeFromCart, clearCart } = useContext(CartContext);
  const navigate = useNavigate();

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // ✅ Fixed: remove toast on item remove
  const handleRemove = (productId) => {
    removeFromCart(productId);
    toast.error("Item removed from cart ❌", {
      duration: 2200,
    });
  };

  // ✅ Fixed: custom styled toast for clearing cart
  const handleClear = () => {
    clearCart();

    toast.custom((t) => (
      <div
        style={{
          display: "flex",
          gap: 12,
          alignItems: "center",
          padding: "10px 14px",
          borderRadius: 10,
          background: "#0f0f0f",
          color: "#fff",
          border: "1px solid #62FF1F",
          boxShadow: "0 6px 18px rgba(0,0,0,0.35)",
          fontFamily: "Poppins, sans-serif",
        }}
      >
        <div style={{ fontSize: 18 }}>🧹</div>
        <div>
          <div style={{ fontWeight: 700 }}>Cart cleared</div>
          <div style={{ fontSize: 12, opacity: 0.85 }}>All items removed</div>
        </div>
        <div style={{ marginLeft: "auto", fontSize: 12, opacity: 0.8 }}>
          {t.visible ? "closing..." : ""}
        </div>
      </div>
    ));
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center bg-white text-gray-900 font-[Poppins]">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-semibold mb-6"
        >
          Your Cart is Empty 🛒
        </motion.h2>
        <Link
          to="/shop"
          className="bg-[#62ff1f] text-black font-semibold px-6 py-3 rounded-full hover:bg-black hover:text-[#62ff1f] transition-all"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-gray-900 py-16 px-6 md:px-16 font-[Poppins]">
      <h1 className="text-4xl font-bold mb-10 text-center uppercase">
        Your Shopping Cart
      </h1>

      <div className="grid md:grid-cols-3 gap-10">
        {/* Cart Items */}
        <div className="md:col-span-2 space-y-6">
          {cart.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="flex flex-col md:flex-row items-center justify-between border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300"
            >
              <div className="flex items-center gap-5">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-24 h-24 object-cover rounded-xl"
                />
                <div>
                  <h3 className="font-semibold text-lg">{item.name}</h3>
                  <p className="text-sm text-gray-600">
                    Size: <span className="font-medium">{item.selectedSize}</span> | Color:{" "}
                    <span className="font-medium">{item.selectedColor}</span>
                  </p>
                  <p className="font-semibold mt-1">
                    LKR {(item.price * item.quantity).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-center mt-4 md:mt-0">
                <p className="text-gray-600 text-sm mb-1">
                  Qty: {item.quantity}
                </p>
                <button
                  onClick={() => handleRemove(item.productId)}
                  className="text-red-500 hover:text-red-700 text-sm font-semibold"
                >
                  Remove
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Summary */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="border border-gray-200 rounded-2xl p-6 shadow-md h-fit"
        >
          <h2 className="text-2xl font-semibold mb-4">Order Summary</h2>
          <div className="flex justify-between mb-3 text-gray-700">
            <span>Subtotal</span>
            <span>LKR {total.toLocaleString()}</span>
          </div>
          <div className="flex justify-between mb-6 text-gray-700">
            <span>Shipping</span>
            <span>Free</span>
          </div>
          <hr className="mb-6" />
          <div className="flex justify-between text-xl font-bold">
            <span>Total</span>
            <span>LKR {total.toLocaleString()}</span>
          </div>

          {/* ✅ Checkout Button with toast */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              toast.success("Proceeding to checkout 🛍️");
              navigate("/checkout");
            }}
            className="w-full mt-8 bg-[#62ff1f] text-black font-semibold py-4 rounded-full hover:bg-black hover:text-[#62ff1f] transition-all duration-300"
          >
            Checkout Now
          </motion.button>

          <button
            onClick={handleClear}
            className="w-full mt-4 text-gray-500 hover:text-red-500 text-sm"
          >
            Clear Cart
          </button>
        </motion.div>
      </div>
    </div>
  );
}
