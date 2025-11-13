import React, { useContext, useState } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { CartContext } from "../context/CartContext";

export default function Checkout() {
  const { cart, clearCart } = useContext(CartContext);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postal: "",
    payment: "COD",
  });

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = 390;
  const grandTotal = total + shipping;

  const handleSubmit = (e) => {
    e.preventDefault();
    clearCart();
    navigate("/order-confirmation");
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 py-16 px-6 md:px-16 font-[Poppins]">
      <h1 className="text-4xl font-bold mb-10 text-center uppercase">
        Checkout
      </h1>

      <div className="grid md:grid-cols-3 gap-10">
        {/* Left - Checkout Form */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="md:col-span-2 border border-gray-200 rounded-2xl p-8 shadow-md"
        >
          <h2 className="text-2xl font-semibold mb-6">Delivery Information</h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Full Name"
                className="border rounded-xl px-4 py-3 w-full focus:ring-2 focus:ring-[#62ff1f] outline-none"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <input
                type="email"
                placeholder="Email"
                className="border rounded-xl px-4 py-3 w-full focus:ring-2 focus:ring-[#62ff1f] outline-none"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Phone Number"
                className="border rounded-xl px-4 py-3 w-full focus:ring-2 focus:ring-[#62ff1f] outline-none"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
              <input
                type="text"
                placeholder="City"
                className="border rounded-xl px-4 py-3 w-full focus:ring-2 focus:ring-[#62ff1f] outline-none"
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </div>

            <input
              type="text"
              placeholder="Address"
              className="border rounded-xl px-4 py-3 w-full focus:ring-2 focus:ring-[#62ff1f] outline-none"
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />

            <input
              type="text"
              placeholder="Postal Code"
              className="border rounded-xl px-4 py-3 w-full focus:ring-2 focus:ring-[#62ff1f] outline-none"
              value={form.postal}
              onChange={(e) => setForm({ ...form, postal: e.target.value })}
            />

            <div className="mt-4">
              <label className="block font-semibold mb-2">
                Payment Method
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  id="cod"
                  name="payment"
                  value="COD"
                  checked={form.payment === "COD"}
                  onChange={(e) => setForm({ ...form, payment: e.target.value })}
                />
                <label htmlFor="cod" className="text-gray-700">
                  Cash on Delivery (COD)
                </label>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="submit"
              className="w-full mt-8 bg-[#62ff1f] text-black font-semibold py-4 rounded-full hover:bg-black hover:text-[#62ff1f] transition-all duration-300"
            >
              Place Order
            </motion.button>
          </form>
        </motion.div>

        {/* Right - Order Summary */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="border border-gray-200 rounded-2xl p-6 shadow-md h-fit"
        >
          <h2 className="text-2xl font-semibold mb-4">Order Summary</h2>

          {cart.map((item, index) => (
            <div
              key={index}
              className="flex items-center justify-between border-b border-gray-100 pb-3 mb-3"
            >
              <div>
                <p className="font-medium">{item.name}</p>
                <p className="text-sm text-gray-600">
                  {item.selectedSize} | {item.selectedColor}
                </p>
                <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
              </div>
              <p className="font-semibold">
                LKR {(item.price * item.quantity).toLocaleString()}
              </p>
            </div>
          ))}

          <div className="flex justify-between mb-3 text-gray-700">
            <span>Subtotal</span>
            <span>LKR {total.toLocaleString()}</span>
          </div>
          <div className="flex justify-between mb-3 text-gray-700">
            <span>Shipping</span>
            <span>LKR {shipping.toLocaleString()}</span>
          </div>
          <hr className="mb-4" />
          <div className="flex justify-between text-xl font-bold">
            <span>Total</span>
            <span>LKR {grandTotal.toLocaleString()}</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
