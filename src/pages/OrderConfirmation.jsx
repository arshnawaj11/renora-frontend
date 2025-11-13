import React, { useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { CheckCircle } from "lucide-react";

export default function OrderConfirmation() {
  // Scroll to top when page loads
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-white text-gray-900 px-6 py-20 font-[Poppins]">
      
      {/* ✅ Success animation */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 120, damping: 10 }}
        className="mb-8"
      >
        <CheckCircle size={100} className="text-[#62ff1f]" />
      </motion.div>

      {/* ✅ Heading */}
      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-4xl font-bold mb-3 uppercase"
      >
        Order Placed Successfully!
      </motion.h1>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="text-gray-600 text-center max-w-md mb-8"
      >
        Thank you for shopping with <span className="text-[#62ff1f] font-semibold">Renora</span>. 
        Your order has been placed successfully. You will receive an update once your order is confirmed and shipped.
      </motion.p>

      {/* ✅ Order Summary Box (dummy for now) */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="border border-gray-200 rounded-2xl shadow-md p-6 w-full max-w-lg mb-10"
      >
        <h2 className="text-2xl font-semibold mb-4">Order Summary</h2>
        <div className="text-gray-700 space-y-2">
          <p><span className="font-medium">Order ID:</span> #REN-{Math.floor(Math.random() * 90000) + 10000}</p>
          <p><span className="font-medium">Payment Method:</span> Cash on Delivery (COD)</p>
          <p><span className="font-medium">Estimated Delivery:</span> 3–5 business days</p>
        </div>
      </motion.div>

      {/* ✅ Continue Shopping Button */}
      <motion.div
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <Link
          to="/shop"
          className="bg-[#62ff1f] text-black font-semibold px-8 py-4 rounded-full hover:bg-black hover:text-[#62ff1f] transition-all duration-300"
        >
          Continue Shopping
        </Link>
      </motion.div>
    </div>
  );
}
