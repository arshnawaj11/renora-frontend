import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import axios from "axios";

export default function OrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);

  const fmt = (n) => `LKR ${Number(n || 0).toLocaleString("en-LK")}`;

  useEffect(() => {
    const token = localStorage.getItem("renoraToken");

    if (!token) {
      navigate("/login");
      return;
    }

    const fetchOrder = async () => {
      try {
        const res = await axios.get("http://127.0.0.1:8000/api/orders", {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        });

        const foundOrder = res.data.find((o) => String(o.id) === String(id));
        setOrder(foundOrder || null);
      } catch (error) {
        console.error(
          "Error fetching order:",
          error.response?.data || error.message
        );
      }
    };

    fetchOrder();
  }, [id, navigate]);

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

  if (!order) {
    return (
      <div className="min-h-screen bg-[#f6f6f6] flex items-center justify-center text-gray-600">
        Loading order...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f6f6] pt-24 pb-16 px-4 text-gray-900">
      <div className="max-w-[1000px] mx-auto">
        <button
          onClick={() => navigate("/orders")}
          className="flex items-center text-gray-500 hover:text-black mb-6"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Orders
        </button>

        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold mb-2">
                Order #{order.id}
              </h1>

              <p className="text-gray-500">
                {new Date(order.created_at).toLocaleDateString("en-LK")}
              </p>
            </div>

            <span
              className={`inline-block px-4 py-2 rounded-full text-sm font-semibold w-fit ${getStatusStyle(
                order.status
              )}`}
            >
              {order.status}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Items</h2>

          <div className="space-y-4">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex justify-between items-center border-b border-gray-100 pb-4"
              >
                <div>
                  <p className="font-medium text-gray-900">
                    {item.product?.name || "Product"}
                  </p>

                  <p className="text-sm text-gray-500 mt-1">
                    Size: {item.size || "-"} | Color:{" "}
                    <span className="capitalize">{item.color || "-"}</span> |
                    Qty: {item.quantity}
                  </p>
                </div>

                <p className="font-semibold text-gray-900">
                  {fmt(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6">
          <h2 className="text-xl font-semibold mb-4">Summary</h2>

          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-500">District</span>
              <span className="font-semibold capitalize">
                {order.district || "-"}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-500">Subtotal</span>
              <span className="font-semibold">{fmt(order.subtotal)}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-500">Shipping Fee</span>
              <span className="font-semibold">{fmt(order.shipping_fee)}</span>
            </div>

            {Number(order.discount_amount || 0) > 0 && (
              <div className="flex justify-between text-green-600">
                <span>
                  Discount {order.coupon_code ? `(${order.coupon_code})` : ""}
                </span>
                <span className="font-semibold">
                  - {fmt(order.discount_amount)}
                </span>
              </div>
            )}

            <hr />

            <div className="flex justify-between text-lg font-bold">
              <span>Total</span>
              <span>{fmt(order.total_amount)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}