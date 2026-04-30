import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";

export default function AdminHome() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("renoraToken");

    const fetchStats = async () => {
      try {
        setLoading(true);
        setErrorMsg("");

        const res = await axios.get("http://127.0.0.1:8000/api/admin/dashboard", {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        });

        setStats(res.data);
      } catch (error) {
        console.error("Dashboard error:", error.response?.data || error.message);

        setErrorMsg(
          error.response?.data?.message ||
            "Failed to load dashboard. Check backend or token."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const Card = ({ title, value, color = "bg-white" }) => (
    <div className={`p-5 rounded-2xl shadow-sm border border-gray-200 ${color}`}>
      <p className="text-sm text-gray-500">{title}</p>
      <h2 className="text-2xl font-bold mt-2 text-gray-900">{value}</h2>
    </div>
  );

  const getStatusBadge = (status) => {
    const base = "text-xs px-3 py-1 rounded-full font-medium";

    switch ((status || "").toLowerCase()) {
      case "pending":
        return `${base} bg-yellow-100 text-yellow-700`;
      case "processing":
        return `${base} bg-purple-100 text-purple-700`;
      case "shipped":
        return `${base} bg-blue-100 text-blue-700`;
      case "delivered":
        return `${base} bg-green-100 text-green-700`;
      case "cancelled":
        return `${base} bg-red-100 text-red-700`;
      default:
        return `${base} bg-gray-100 text-gray-700`;
    }
  };

  const monthlySalesData =
    stats?.monthly_sales?.map((item) => ({
      month: item.month,
      total: Number(item.total),
    })) || [];

  const statusChartData = stats?.status_summary
    ? [
        {
          name: "Pending",
          value: stats.status_summary.pending || 0,
          color: "#facc15",
        },
        {
          name: "Processing",
          value: stats.status_summary.processing || 0,
          color: "#c4b5fd",
        },
        {
          name: "Shipped",
          value: stats.status_summary.shipped || 0,
          color: "#93c5fd",
        },
        {
          name: "Delivered",
          value: stats.status_summary.delivered || 0,
          color: "#86efac",
        },
        {
          name: "Cancelled",
          value: stats.status_summary.cancelled || 0,
          color: "#fca5a5",
        },
      ]
    : [];

  if (loading) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6 text-gray-900">Admin Dashboard</h1>
        <div className="bg-white p-6 rounded-2xl shadow border border-gray-200 text-gray-500">
          Loading dashboard...
        </div>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6 text-gray-900">Admin Dashboard</h1>
        <div className="bg-red-50 border border-red-200 text-red-600 p-6 rounded-2xl">
          {errorMsg}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8 bg-[#f8f8f8] min-h-screen">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome to Renora admin overview</p>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <Card title="Total Orders" value={stats?.total_orders ?? 0} />
        <Card
          title="Revenue"
          value={`LKR ${Number(stats?.total_revenue ?? 0).toLocaleString()}`}
          color="bg-green-50"
        />
        <Card
          title="Pending Orders"
          value={stats?.pending_orders ?? 0}
          color="bg-yellow-50"
        />
        <Card
          title="Delivered Orders"
          value={stats?.delivered_orders ?? 0}
          color="bg-blue-50"
        />
        <Card
          title="Products"
          value={stats?.total_products ?? 0}
          color="bg-purple-50"
        />
        <Card
          title="Users"
          value={stats?.total_users ?? 0}
          color="bg-indigo-50"
        />
        <Card
          title="Low Stock"
          value={stats?.low_stock ?? 0}
          color="bg-red-50"
        />
        <Card
          title="Shipped Orders"
          value={stats?.shipped_orders ?? 0}
          color="bg-cyan-50"
        />
      </div>

      <div className="grid xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
          <h2 className="text-xl font-semibold mb-4 text-gray-900">Recent Orders</h2>

          {!stats?.recent_orders || stats.recent_orders.length === 0 ? (
            <p className="text-gray-500">No recent orders</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 border-b">
                    <th className="py-3">Order ID</th>
                    <th>Customer</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recent_orders.map((order) => (
                    <tr key={order.id} className="border-b hover:bg-gray-50 transition">
                      <td className="py-3 font-medium text-gray-900">#{order.id}</td>
                      <td className="text-gray-700">{order.customer_name}</td>
                      <td className="text-gray-700">
                        LKR {Number(order.total_amount ?? 0).toLocaleString()}
                      </td>
                      <td>
                        <span className={getStatusBadge(order.status)}>
                          {order.status}
                        </span>
                      </td>
                      <td className="text-gray-600">
                        {order.created_at
                          ? new Date(order.created_at).toLocaleDateString()
                          : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
          <h2 className="text-xl font-semibold mb-4 text-gray-900">Low Stock Products</h2>

          {!stats?.low_stock_products || stats.low_stock_products.length === 0 ? (
            <p className="text-gray-500">No low stock products</p>
          ) : (
            <div className="space-y-3">
              {stats.low_stock_products.map((item) => (
                <div
                  key={item.id}
                  className="border border-gray-100 rounded-2xl p-4 bg-gray-50"
                >
                  <p className="font-medium text-gray-900">{item.product_name}</p>
                  <p className="text-sm text-gray-500 mt-1">Size: {item.size}</p>
                  <p className="text-sm text-red-500 font-semibold mt-1">
                    Stock: {item.stock}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid xl:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Monthly Sales Chart</h2>
            <span className="text-sm text-gray-400">This Year</span>
          </div>

          {monthlySalesData.length === 0 ? (
            <p className="text-gray-500">No monthly sales data yet</p>
          ) : (
            <div className="w-full h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={monthlySalesData}
                  margin={{ top: 10, right: 20, left: -10, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#ececec" />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: "#6b7280", fontSize: 13 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#6b7280", fontSize: 13 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(0,0,0,0.03)" }}
                    contentStyle={{
                      backgroundColor: "#ffffff",
                      border: "1px solid #e5e7eb",
                      borderRadius: "14px",
                      boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
                    }}
                    formatter={(value) => [
                      `LKR ${Number(value).toLocaleString()}`,
                      "Sales",
                    ]}
                  />
                  <Bar
                    dataKey="total"
                    radius={[14, 14, 0, 0]}
                    fill="#86efac"
                    barSize={70}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Order Status Chart</h2>
            <span className="text-sm text-gray-400">Live Summary</span>
          </div>

          {statusChartData.length === 0 ? (
            <p className="text-gray-500">No status data yet</p>
          ) : (
            <>
              <div className="w-full h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusChartData}
                      dataKey="value"
                      nameKey="name"
                      outerRadius={95}
                      innerRadius={58}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {statusChartData.map((entry, index) => (
                        <Cell key={index} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #e5e7eb",
                        borderRadius: "14px",
                        boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="flex flex-wrap gap-4 mt-4">
                {statusChartData.map((item, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-full inline-block"
                      style={{ backgroundColor: item.color }}
                    ></span>
                    <span className="text-sm text-gray-600">
                      {item.name} ({item.value})
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="grid xl:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
          <h2 className="text-xl font-semibold mb-4 text-gray-900">
            Order Status Summary
          </h2>

          <div className="space-y-3">
            {stats?.status_summary &&
              Object.entries(stats.status_summary).map(([key, value]) => (
                <div
                  key={key}
                  className="flex items-center justify-between border-b border-gray-100 pb-3"
                >
                  <span className="capitalize text-gray-600">{key}</span>
                  <span className="font-bold text-gray-900">{value}</span>
                </div>
              ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
          <h2 className="text-xl font-semibold mb-4 text-gray-900">
            Top Selling Products
          </h2>

          {!stats?.top_selling_products || stats.top_selling_products.length === 0 ? (
            <p className="text-gray-500">No sales data yet</p>
          ) : (
            <div className="space-y-3">
              {stats.top_selling_products.map((item, index) => (
                <div
                  key={item.product_id}
                  className="flex items-center justify-between border-b border-gray-100 pb-3"
                >
                  <div>
                    <p className="font-medium text-gray-900">
                      {index + 1}. {item.product_name}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-gray-700">
                    {item.total_qty} sold
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}