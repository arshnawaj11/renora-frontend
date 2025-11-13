import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Package, Truck } from "lucide-react";

export default function Orders() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const raw = localStorage.getItem("renoraUser");
    if (!raw) {
      navigate("/login");
      return;
    }
    try {
      setUser(JSON.parse(raw));
    } catch {
      localStorage.removeItem("renoraUser");
      navigate("/login");
    }

    const storedOrders = localStorage.getItem("renoraOrders");
    if (storedOrders) setOrders(JSON.parse(storedOrders));
  }, [navigate]);

  const fmt = (n) => `LKR ${Number(n).toLocaleString("en-LK")}`;

  return (
    <div className="min-h-screen bg-white text-gray-900 pt-20 pb-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate("/profile")}
              className="flex items-center text-gray-600 hover:text-black transition"
            >
              <ArrowLeft className="w-5 h-5 mr-1" /> Back
            </button>
            <h1 className="text-2xl font-bold">My Orders</h1>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-16 text-gray-600">
            <Package className="w-12 h-12 mx-auto mb-3 text-gray-400" />
            <p className="text-lg">You haven’t placed any orders yet.</p>
            <Link
              to="/products"
              className="inline-block mt-4 px-5 py-2 bg-[#62ff1f] text-black font-semibold rounded-full hover:brightness-95 transition"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="space-y-6"
          >
            {orders.map((o) => (
              <div
                key={o.id}
                className="border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
                  <div>
                    <p className="text-sm text-gray-500">Order ID</p>
                    <p className="font-semibold">{o.id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Date</p>
                    <p className="font-medium">{o.date}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Status</p>
                    <p
                      className={`font-semibold ${
                        o.status === "Delivered"
                          ? "text-green-600"
                          : "text-yellow-600"
                      }`}
                    >
                      {o.status}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Total</p>
                    <p className="font-semibold">{fmt(o.total)}</p>
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-4 flex flex-wrap gap-3 justify-end">
                  <button
                    onClick={() => {
                      localStorage.setItem("lastViewedOrder", JSON.stringify(o));
                      navigate(`/orders/${o.id}`);
                    }}
                    className="px-4 py-2 text-sm font-medium border border-gray-200 rounded-full hover:bg-gray-50 transition"
                  >
                    View Details
                  </button>
                  <button
                    className="px-4 py-2 text-sm font-medium bg-[#62ff1f] text-black rounded-full hover:brightness-95 transition flex items-center gap-1"
                  >
                    <Truck className="w-4 h-4" /> Track Order
                  </button>
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
