import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [activeStatus, setActiveStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  const navigate = useNavigate();
  const token = localStorage.getItem("renoraToken");

  const statusTabs = [
    { key: "all", label: "All" },
    { key: "pending", label: "Pending" },
    { key: "processing", label: "Processing" },
    { key: "shipped", label: "Shipped" },
    { key: "delivered", label: "Delivered" },
    { key: "cancelled", label: "Cancelled" },
  ];

  useEffect(() => {
    fetchOrders();
  }, [activeStatus, search, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeStatus, search]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setErrorMsg("");

      const res = await axios.get("http://127.0.0.1:8000/api/admin/orders", {
        params: {
          status: activeStatus,
          search: search,
          page: currentPage,
        },
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      setOrders(res.data.data || []);
      setCurrentPage(res.data.current_page || 1);
      setLastPage(res.data.last_page || 1);
    } catch (error) {
      console.error("Orders fetch error:", error.response?.data || error.message);
      setErrorMsg(error.response?.data?.message || "Failed to load orders.");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await axios.put(
        `http://127.0.0.1:8000/api/admin/orders/${id}/status`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      fetchOrders();
    } catch (error) {
      console.error("Status update error:", error.response?.data || error.message);
      alert(error.response?.data?.message || "Failed to update status.");
    }
  };

  const statusColor = (status) => {
    switch ((status || "").toLowerCase()) {
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "processing":
        return "bg-purple-100 text-purple-700";
      case "shipped":
        return "bg-blue-100 text-blue-700";
      case "delivered":
        return "bg-green-100 text-green-700";
      case "cancelled":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  if (loading) {
    return (
      <div className="p-6 md:p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Orders Management</h1>
        <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-6 text-gray-500">
          Loading orders...
        </div>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="p-6 md:p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Orders Management</h1>
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-3xl p-6">
          {errorMsg}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Orders Management</h1>
        <p className="text-gray-500 mt-1">
          Manage customer orders, track statuses, and view details
        </p>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-4 md:p-5">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {statusTabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveStatus(tab.key)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                  activeStatus === tab.key
                    ? "bg-black text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="w-full xl:w-80">
            <input
              type="text"
              placeholder="Search by order ID, customer, or phone"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-black/10"
            />
          </div>
        </div>
      </div>

      <div className="hidden lg:block bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
              <tr>
                <th className="p-4 text-left">Order</th>
                <th className="p-4 text-left">Customer</th>
                <th className="p-4 text-left">Phone</th>
                <th className="p-4 text-left">Total</th>
                <th className="p-4 text-left">Status</th>
                <th className="p-4 text-left">Date</th>
                <th className="p-4 text-left">Action</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => (
                <tr
                  key={order.id}
                  className="border-t border-gray-100 hover:bg-gray-50 transition"
                >
                  <td className="p-4 font-semibold text-gray-900">#{order.id}</td>
                  <td className="p-4 text-gray-700">{order.full_name}</td>
                  <td className="p-4 text-gray-700">{order.phone}</td>
                  <td className="p-4 font-medium text-gray-900">
                    LKR {Number(order.total_amount ?? 0).toLocaleString()}
                  </td>
                  <td className="p-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColor(
                        order.status
                      )}`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="p-4 text-gray-600">
                    {order.created_at
                      ? new Date(order.created_at).toLocaleDateString()
                      : "-"}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => navigate(`/admin/orders/${order.id}`)}
                        className="bg-black text-white px-4 py-2 rounded-xl text-xs font-medium hover:bg-gray-800 transition"
                      >
                        View
                      </button>

                      <select
                        value={order.status}
                        onChange={(e) => updateStatus(order.id, e.target.value)}
                        className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-black/10"
                      >
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {orders.length === 0 && (
          <div className="p-8 text-center text-gray-500">No orders found</div>
        )}

        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((prev) => prev - 1)}
            className="px-4 py-2 rounded-xl bg-gray-100 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-200 transition"
          >
            Previous
          </button>

          <span className="text-sm text-gray-600">
            Page {currentPage} of {lastPage}
          </span>

          <button
            disabled={currentPage === lastPage}
            onClick={() => setCurrentPage((prev) => prev + 1)}
            className="px-4 py-2 rounded-xl bg-gray-100 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-200 transition"
          >
            Next
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:hidden">
        {orders.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-6 text-center text-gray-500">
            No orders found
          </div>
        ) : (
          orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-3xl shadow-sm border border-gray-200 p-5 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-gray-500">Order</p>
                  <h3 className="text-lg font-bold text-gray-900">#{order.id}</h3>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColor(
                    order.status
                  )}`}
                >
                  {order.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">Customer</p>
                  <p className="font-medium text-gray-900">{order.full_name}</p>
                </div>

                <div>
                  <p className="text-gray-500">Phone</p>
                  <p className="font-medium text-gray-900">{order.phone}</p>
                </div>

                <div>
                  <p className="text-gray-500">Total</p>
                  <p className="font-medium text-gray-900">
                    LKR {Number(order.total_amount ?? 0).toLocaleString()}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500">Date</p>
                  <p className="font-medium text-gray-900">
                    {order.created_at
                      ? new Date(order.created_at).toLocaleDateString()
                      : "-"}
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => navigate(`/admin/orders/${order.id}`)}
                  className="bg-black text-white px-4 py-3 rounded-2xl text-sm font-medium hover:bg-gray-800 transition"
                >
                  View Details
                </button>

                <select
                  value={order.status}
                  onChange={(e) => updateStatus(order.id, e.target.value)}
                  className="border border-gray-200 rounded-2xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-black/10"
                >
                  <option value="pending">Pending</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          ))
        )}

        {orders.length > 0 && (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-4 flex items-center justify-between">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => prev - 1)}
              className="px-4 py-2 rounded-xl bg-gray-100 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>

            <span className="text-sm text-gray-600">
              {currentPage} / {lastPage}
            </span>

            <button
              disabled={currentPage === lastPage}
              onClick={() => setCurrentPage((prev) => prev + 1)}
              className="px-4 py-2 rounded-xl bg-gray-100 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}