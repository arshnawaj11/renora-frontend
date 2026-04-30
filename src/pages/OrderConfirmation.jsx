import React, { useEffect } from "react";
import { motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { CheckCircle2, PackageCheck, Truck, CreditCard } from "lucide-react";

export default function OrderConfirmation() {
  const location = useLocation();

  const orderId = location.state?.orderId;
  const customerName = location.state?.customerName || "Customer";
  const email = location.state?.email || "";
  const phone = location.state?.phone || "";

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-[#f6f6f6] text-gray-900 px-4 py-24">
      <div className="max-w-[950px] mx-auto">
        <div className="rounded-[32px] border border-gray-200 bg-white shadow-sm overflow-hidden">
          {/* TOP HERO */}
          <div className="relative px-6 sm:px-10 py-12 sm:py-14 text-center bg-[radial-gradient(circle_at_top,rgba(98,255,31,0.10),transparent_35%),white]">
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 130, damping: 12 }}
              className="mb-6 flex justify-center"
            >
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#f6ffe9] border border-[#dff7c6] shadow-sm">
                <CheckCircle2 className="h-14 w-14 text-[#55c70a]" />
              </div>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-xs uppercase tracking-[0.3em] text-gray-400 mb-3"
            >
              Order Confirmed
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.18 }}
              className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight"
            >
              Thank you, {customerName}!
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.28 }}
              className="text-gray-500 text-sm sm:text-base max-w-2xl mx-auto mt-4 leading-relaxed"
            >
              Your order has been placed successfully. We’ll prepare it soon and
              update you once it is confirmed and shipped.
            </motion.p>
          </div>

          {/* MAIN CONTENT */}
          <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-6 p-6 sm:p-8 lg:p-10 bg-[#fcfcfc]">
            {/* LEFT */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="rounded-[28px] border border-gray-200 bg-white p-6 shadow-sm"
            >
              <h2 className="text-2xl font-bold mb-5">Order Summary</h2>

              <div className="space-y-4 text-gray-700">
                <div className="flex items-start justify-between gap-4">
                  <span className="text-gray-500">Order ID</span>
                  <span className="font-semibold text-[#55c70a]">
                    #{orderId || "N/A"}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-4">
                  <span className="text-gray-500">Payment Method</span>
                  <span className="font-medium">Cash on Delivery (COD)</span>
                </div>

                <div className="flex items-start justify-between gap-4">
                  <span className="text-gray-500">Estimated Delivery</span>
                  <span className="font-medium">3–5 business days</span>
                </div>

                {email && (
                  <div className="flex items-start justify-between gap-4">
                    <span className="text-gray-500">Email</span>
                    <span className="font-medium break-all text-right">{email}</span>
                  </div>
                )}

                {phone && (
                  <div className="flex items-start justify-between gap-4">
                    <span className="text-gray-500">Phone</span>
                    <span className="font-medium">{phone}</span>
                  </div>
                )}
              </div>

              <div className="mt-8 rounded-2xl bg-[#f8f8f8] border border-gray-100 p-4">
                <p className="text-sm text-gray-500 leading-relaxed">
                  Keep your order ID for future reference. Our team will contact
                  you if any delivery confirmation is needed.
                </p>
              </div>
            </motion.div>

            {/* RIGHT */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.42 }}
              className="rounded-[28px] border border-gray-200 bg-white p-6 shadow-sm"
            >
              <h2 className="text-2xl font-bold mb-5">What Happens Next</h2>

              <div className="space-y-4">
                <div className="flex items-start gap-4 rounded-2xl border border-gray-100 bg-[#fafafa] p-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f6ffe9] text-[#55c70a]">
                    <PackageCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold">Order Review</p>
                    <p className="text-sm text-gray-500 mt-1">
                      We’ll review and confirm your order details.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 rounded-2xl border border-gray-100 bg-[#fafafa] p-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f6ffe9] text-[#55c70a]">
                    <Truck className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold">Delivery Processing</p>
                    <p className="text-sm text-gray-500 mt-1">
                      Your package will be prepared and sent for delivery.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 rounded-2xl border border-gray-100 bg-[#fafafa] p-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f6ffe9] text-[#55c70a]">
                    <CreditCard className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold">Pay on Delivery</p>
                    <p className="text-sm text-gray-500 mt-1">
                      Payment will be collected when your order arrives.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Link
                  to="/shop"
                  className="flex items-center justify-center rounded-full bg-black px-6 py-3 font-semibold text-white transition hover:bg-[#62ff1f] hover:text-black"
                >
                  Continue Shopping
                </Link>

                <Link
                  to="/orders"
                  className="flex items-center justify-center rounded-full border border-gray-300 bg-white px-6 py-3 font-semibold text-gray-800 transition hover:border-[#62ff1f] hover:text-[#62ff1f]"
                >
                  View My Orders
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}