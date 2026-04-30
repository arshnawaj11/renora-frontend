import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Package } from "lucide-react";
import axios from "axios";

export default function Orders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fmt = (n) => `LKR ${Number(n).toLocaleString("en-LK")}`;

  useEffect(() => {
    const token = localStorage.getItem("renoraToken");
    const rawUser = localStorage.getItem("renoraUser");

    if (!token || !rawUser) {
      navigate("/login");
      return;
    }

    const fetchOrders = async () => {
      try {
        const res = await axios.get("http://127.0.0.1:8000/api/orders", {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        });

        setOrders(res.data);
      } catch (error) {
        console.error(
          "Error fetching orders:",
          error.response?.data || error.message
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [navigate]);

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "delivered":
        return "bg-[#eaffea] text-green-600";
      case "shipped":
        return "bg-[#eaf4ff] text-blue-600";
      case "cancelled":
        return "bg-[#ffeaea] text-red-600";
      default:
        return "bg-[#fff7e6] text-yellow-600";
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f6f6] text-gray-900 pt-24 pb-16">
      <div className="max-w-[1100px] mx-auto px-4">
        {/* HEADER */}
        <div className="mb-10">
          <button
            onClick={() => navigate("/profile")}
            className="flex items-center text-gray-500 hover:text-black mb-4"
          >
            <ArrowLeft className="w-5 h-5 mr-2" /> Back
          </button>

          <h1 className="text-3xl sm:text-4xl font-bold">My Orders</h1>
          <p className="text-gray-500 mt-2">Track and manage your purchases</p>
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="text-center py-20 text-gray-500">Loading orders...</div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 text-center shadow-sm border">
            <Package className="w-14 h-14 mx-auto text-gray-400 mb-4" />
            <p className="text-lg mb-6">You haven’t placed any orders yet</p>

            <Link
              to="/shop"
              className="bg-black text-white px-6 py-3 rounded-full hover:bg-[#62ff1f] hover:text-black transition"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => navigate(`/orders/${order.id}`)}
                className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 cursor-pointer hover:shadow-lg transition"
              >
                {/* TOP ROW */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-5">
                  <div>
                    <p className="text-sm text-gray-400">Order ID</p>
                    <p className="font-semibold text-lg">#{order.id}</p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-400">Date</p>
                    <p>
                      {new Date(order.created_at).toLocaleDateString("en-LK")}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-400">Status</p>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusStyle(
                        order.status
                      )}`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div>
                    <p className="text-sm text-gray-400">Total</p>
                    <p className="font-bold text-lg">{fmt(order.total_amount)}</p>
                  </div>
                </div>

                {/* ITEMS */}
                <div className="border-t pt-4 space-y-3">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between items-center"
                    >
                      <div>
                        <p className="font-medium">
                          {item.product?.name || "Product"}
                        </p>
                        <p className="text-sm text-gray-500">
                          {item.size} × {item.quantity}
                        </p>
                      </div>

                      <p className="font-semibold">
                        {fmt(item.price * item.quantity)}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}