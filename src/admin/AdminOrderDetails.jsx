import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";

export default function AdminOrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [note, setNote] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  const token = localStorage.getItem("renoraToken");
  const fallbackImage = "http://localhost:5173/img/renora-logo.png";

  const fmt = (n) => `LKR ${Number(n || 0).toLocaleString("en-LK")}`;

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      setErrorMsg("");

      const res = await axios.get(
        `http://127.0.0.1:8000/api/admin/orders/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      setOrder(res.data);
      setNote(res.data.admin_note || "");
    } catch (error) {
      console.error("Order details error:", error.response?.data || error.message);
      setErrorMsg(error.response?.data?.message || "Failed to load order details.");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (status) => {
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

      setOrder((prev) => ({ ...prev, status }));
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update status.");
    }
  };

  const saveAdminNote = async () => {
    try {
      setSavingNote(true);

      const res = await axios.put(
        `http://127.0.0.1:8000/api/admin/orders/${id}/note`,
        { admin_note: note },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      setOrder((prev) => ({
        ...prev,
        admin_note: res.data.order.admin_note,
      }));

      alert("Note saved successfully");
    } catch (error) {
      alert(error.response?.data?.message || "Failed to save note");
    } finally {
      setSavingNote(false);
    }
  };

  const downloadInvoice = async () => {
    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/admin/orders/${id}/invoice`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/pdf",
          },
        }
      );

      if (!response.ok) throw new Error("Failed to download invoice");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = `renora-invoice-${id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      alert("Failed to download invoice");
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

  const itemCount =
    order?.items?.reduce((total, item) => total + Number(item.quantity || 0), 0) || 0;

  const orderSteps = ["pending", "processing", "shipped", "delivered"];

  const getStepState = (step) => {
    const current = (order?.status || "").toLowerCase();

    if (current === "cancelled") return "cancelled";

    const currentIndex = orderSteps.indexOf(current);
    const stepIndex = orderSteps.indexOf(step);

    if (stepIndex < currentIndex) return "completed";
    if (stepIndex === currentIndex) return "current";
    return "upcoming";
  };

  const stepClasses = (step) => {
    const state = getStepState(step);

    if (state === "completed") {
      return {
        dot: "bg-green-500",
        line: "bg-green-500",
        text: "text-green-700",
        card: "border-green-200 bg-green-50",
      };
    }

    if (state === "current") {
      return {
        dot: "bg-black",
        line: "bg-gray-200",
        text: "text-gray-900",
        card: "border-black bg-white",
      };
    }

    return {
      dot: "bg-gray-300",
      line: "bg-gray-200",
      text: "text-gray-400",
      card: "border-gray-200 bg-gray-50",
    };
  };

  const imageUrlToDataUrl = async (url) => {
    const response = await fetch(url);
    const blob = await response.blob();

    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const handlePrintInvoice = async () => {
    if (!order) return;

    try {
      const logoDataUrl = await imageUrlToDataUrl(
        "http://localhost:5173/img/renora-logo.png"
      );

      const itemRows = (order.items || [])
        .map((item, index) => {
          const subtotal = Number(item.price ?? 0) * Number(item.quantity ?? 0);

          return `
            <tr>
              <td style="padding:12px;border-bottom:1px solid #e5e7eb;">${index + 1}</td>
              <td style="padding:12px;border-bottom:1px solid #e5e7eb;">${item.product?.name || "-"}</td>
              <td style="padding:12px;border-bottom:1px solid #e5e7eb;">${item.size || "-"}</td>
              <td style="padding:12px;border-bottom:1px solid #e5e7eb;">${item.color || "-"}</td>
              <td style="padding:12px;border-bottom:1px solid #e5e7eb;">${item.quantity || 0}</td>
              <td style="padding:12px;border-bottom:1px solid #e5e7eb;">LKR ${Number(item.price ?? 0).toLocaleString()}</td>
              <td style="padding:12px;border-bottom:1px solid #e5e7eb;font-weight:700;">LKR ${subtotal.toLocaleString()}</td>
            </tr>
          `;
        })
        .join("");

      const discountRow =
        Number(order.discount_amount || 0) > 0
          ? `
              <div class="summary-row discount-row">
                <span>Discount ${order.coupon_code ? `(${order.coupon_code})` : ""}</span>
                <span>- LKR ${Number(order.discount_amount ?? 0).toLocaleString()}</span>
              </div>
            `
          : "";

      const couponInfo =
        order.coupon_code
          ? `<div class="row"><span class="label">Coupon:</span> ${order.coupon_code}</div>`
          : "";

      const printWindow = window.open("", "_blank", "width=1000,height=800");

      if (!printWindow) {
        alert("Popup blocked. Please allow popups to print the invoice.");
        return;
      }

      printWindow.document.write(`
        <html>
          <head>
            <title>Renora Invoice #${order.id}</title>
            <style>
              * { box-sizing: border-box; }
              body {
                font-family: Arial, sans-serif;
                color: #111827;
                margin: 0;
                padding: 36px;
                background: #ffffff;
              }
              .topbar {
                display: flex;
                justify-content: space-between;
                align-items: center;
                border-bottom: 2px solid #111827;
                padding-bottom: 18px;
                margin-bottom: 28px;
              }
              .brand-wrap {
                display: flex;
                align-items: center;
                gap: 18px;
              }
              .logo {
                height: 82px;
                width: 82px;
                object-fit: contain;
              }
              .brand-title {
                font-size: 30px;
                font-weight: 800;
                letter-spacing: 1px;
              }
              .brand-sub {
                font-size: 13px;
                color: #6b7280;
                line-height: 1.4;
              }
              .invoice-box { text-align: right; }
              .invoice-title {
                font-size: 28px;
                font-weight: 800;
                margin-bottom: 8px;
              }
              .invoice-meta {
                font-size: 14px;
                color: #4b5563;
                line-height: 1.8;
              }
              .grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 20px;
                margin-bottom: 28px;
              }
              .card {
                border: 1px solid #e5e7eb;
                border-radius: 16px;
                background: #f9fafb;
                padding: 18px;
              }
              .card h3 {
                margin: 0 0 14px 0;
                font-size: 18px;
              }
              .row {
                margin-bottom: 10px;
                font-size: 14px;
                line-height: 1.6;
              }
              .label {
                color: #6b7280;
                font-weight: 600;
              }
              .table-card {
                border: 1px solid #e5e7eb;
                border-radius: 16px;
                overflow: hidden;
                margin-top: 10px;
              }
              table {
                width: 100%;
                border-collapse: collapse;
              }
              th {
                background: #f3f4f6;
                text-align: left;
                padding: 14px 12px;
                font-size: 12px;
                text-transform: uppercase;
                letter-spacing: 0.5px;
              }
              td { font-size: 13px; }
              .summary-wrap {
                display: flex;
                justify-content: flex-end;
                margin-top: 24px;
              }
              .summary-box {
                width: 360px;
                border: 1px solid #e5e7eb;
                border-radius: 16px;
                background: #f9fafb;
                padding: 18px;
              }
              .summary-row {
                display: flex;
                justify-content: space-between;
                padding: 10px 0;
                border-bottom: 1px solid #e5e7eb;
                font-size: 14px;
                gap: 20px;
              }
              .discount-row {
                color: #16a34a;
                font-weight: 800;
              }
              .summary-row:last-child {
                border-bottom: none;
                padding-top: 16px;
                font-size: 22px;
                font-weight: 800;
              }
              .footer {
                margin-top: 36px;
                text-align: center;
                color: #6b7280;
                font-size: 13px;
              }
              @media print {
                body { padding: 20px; }
              }
            </style>
          </head>
          <body>
            <div class="topbar">
              <div class="brand-wrap">
                <img src="${logoDataUrl}" alt="Renora Logo" class="logo" />
                <div>
                  <div class="brand-title">RENORA</div>
                  <div class="brand-sub">Minimal Streetwear.</div>
                  <div class="brand-sub">Maximum Identity.</div>
                </div>
              </div>

              <div class="invoice-box">
                <div class="invoice-title">INVOICE</div>
                <div class="invoice-meta">
                  <div><strong>Invoice #:</strong> ${order.id}</div>
                  <div><strong>Date:</strong> ${
                    order.created_at
                      ? new Date(order.created_at).toLocaleDateString()
                      : "-"
                  }</div>
                  <div><strong>Status:</strong> ${order.status || "-"}</div>
                </div>
              </div>
            </div>

            <div class="grid">
              <div class="card">
                <h3>Customer Details</h3>
                <div class="row"><span class="label">Name:</span> ${order.full_name || "-"}</div>
                <div class="row"><span class="label">Phone:</span> ${order.phone || "-"}</div>
                <div class="row"><span class="label">Address:</span> ${order.address || "-"}</div>
                ${couponInfo}
              </div>

              <div class="card">
                <h3>Order Information</h3>
                <div class="row"><span class="label">Order ID:</span> #${order.id}</div>
                <div class="row"><span class="label">Items:</span> ${itemCount}</div>
                <div class="row"><span class="label">District:</span> ${order.district || "-"}</div>
                <div class="row"><span class="label">User Account:</span> ${order.user?.name || "Guest / Not available"}</div>
              </div>
            </div>

            <h3 style="margin-bottom: 12px;">Order Items</h3>

            <div class="table-card">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Product</th>
                    <th>Size</th>
                    <th>Color</th>
                    <th>Qty</th>
                    <th>Unit Price</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemRows}
                </tbody>
              </table>
            </div>

            <div class="summary-wrap">
              <div class="summary-box">
                <div class="summary-row">
                  <span>Total Items</span>
                  <span>${itemCount}</span>
                </div>

                <div class="summary-row">
                  <span>Status</span>
                  <span style="text-transform: capitalize;">${order.status || "-"}</span>
                </div>

                <div class="summary-row">
                  <span>District</span>
                  <span style="text-transform: capitalize;">${order.district || "-"}</span>
                </div>

                <div class="summary-row">
                  <span>Subtotal</span>
                  <span>LKR ${Number(order.subtotal ?? 0).toLocaleString()}</span>
                </div>

                <div class="summary-row">
                  <span>Shipping Fee</span>
                  <span>LKR ${Number(order.shipping_fee ?? 0).toLocaleString()}</span>
                </div>

                ${discountRow}

                <div class="summary-row">
                  <span>Total Amount</span>
                  <span>LKR ${Number(order.total_amount ?? 0).toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div class="footer">
              Thank you for shopping with Renora.
            </div>
          </body>
        </html>
      `);

      printWindow.document.close();

      setTimeout(() => {
        printWindow.focus();
        printWindow.print();
      }, 500);
    } catch (error) {
      console.error("Print invoice error:", error);
      alert("Failed to load logo for invoice.");
    }
  };

  if (loading) {
    return (
      <div className="p-6 md:p-8">
        <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-6 text-gray-500">
          Loading order details...
        </div>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="p-6 md:p-8">
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-3xl p-6">
          {errorMsg}
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="p-6 md:p-8">
        <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-6 text-gray-500">
          Order not found
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start gap-3 flex-wrap">
            <button
              onClick={() => navigate("/admin/orders")}
              className="px-4 py-2 rounded-2xl border border-gray-200 bg-white text-sm font-medium hover:bg-gray-50 transition"
            >
              ← Back to Orders
            </button>

            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Order #{order.id}
              </h1>
              <p className="text-gray-500 mt-1">
                View full customer order details and manage status
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex gap-2">
              <button
                onClick={handlePrintInvoice}
                className="px-4 py-2 rounded-2xl bg-black text-white text-sm font-medium hover:bg-gray-800 transition"
              >
                Print
              </button>

              <button
                onClick={downloadInvoice}
                className="px-4 py-2 rounded-2xl bg-green-600 text-white text-sm font-medium hover:bg-green-700 transition"
              >
                Download PDF
              </button>
            </div>

            <span
              className={`px-4 py-2 rounded-full text-sm font-semibold w-fit ${statusColor(
                order.status
              )}`}
            >
              {order.status}
            </span>

            <select
              value={order.status}
              onChange={(e) => updateStatus(e.target.value)}
              className="border border-gray-200 rounded-2xl px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-black/10 bg-white"
            >
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Status Timeline
            </h2>
            {order.status === "cancelled" && (
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                Order Cancelled
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {orderSteps.map((step, index) => {
              const classes = stepClasses(step);

              return (
                <div
                  key={step}
                  className={`rounded-2xl border p-4 ${classes.card}`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-4 h-4 rounded-full ${classes.dot}`}></span>
                    <span className={`font-medium capitalize ${classes.text}`}>
                      {step}
                    </span>
                  </div>

                  {index < orderSteps.length - 1 && (
                    <div className={`mt-4 h-1 rounded-full ${classes.line}`}></div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-semibold text-gray-900">
                Order Items
              </h2>
              <span className="text-sm text-gray-500">
                {itemCount} item{itemCount !== 1 ? "s" : ""}
              </span>
            </div>

            {!order.items || order.items.length === 0 ? (
              <p className="text-gray-500">No items found in this order.</p>
            ) : (
              <div className="space-y-4">
                {order.items.map((item) => {
                  const imagePath = item.product?.images?.[0]?.image_path
                    ? `http://127.0.0.1:8000/storage/${item.product.images[0].image_path}`
                    : fallbackImage;

                  const subtotal =
                    Number(item.price ?? 0) * Number(item.quantity ?? 0);

                  return (
                    <div
                      key={item.id}
                      className="flex flex-col sm:flex-row sm:items-center gap-4 border border-gray-100 rounded-2xl p-4 bg-gray-50"
                    >
                      <img
                        src={imagePath}
                        alt={item.product?.name || "Product"}
                        className="w-24 h-24 object-cover rounded-2xl border border-gray-200 bg-white"
                        onError={(e) => {
                          e.currentTarget.src = fallbackImage;
                        }}
                      />

                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 text-lg">
                          {item.product?.name || "Unnamed Product"}
                        </h3>

                        <div className="mt-2 space-y-1 text-sm text-gray-600">
                          <p>Size: {item.size || "-"}</p>
                          <p>
                            Color:{" "}
                            <span className="font-semibold text-gray-900 capitalize">
                              {item.color || "-"}
                            </span>
                          </p>
                          <p>Quantity: {item.quantity || 0}</p>
                          <p>
                            Unit Price: LKR{" "}
                            {Number(item.price ?? 0).toLocaleString()}
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="text-sm text-gray-500">Subtotal</p>
                        <p className="text-lg font-bold text-gray-900">
                          LKR {subtotal.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-5">
              Customer Info
            </h2>

            <div className="space-y-4 text-sm">
              <div>
                <p className="text-gray-500">Full Name</p>
                <p className="font-medium text-gray-900 mt-1">
                  {order.full_name || "-"}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Phone</p>
                <p className="font-medium text-gray-900 mt-1">
                  {order.phone || "-"}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Address</p>
                <p className="font-medium text-gray-900 mt-1 leading-relaxed">
                  {order.address || "-"}
                </p>
              </div>

              <div>
                <p className="text-gray-500">District</p>
                <p className="font-medium text-gray-900 mt-1 capitalize">
                  {order.district || "-"}
                </p>
              </div>

              {order.coupon_code && (
                <div>
                  <p className="text-gray-500">Coupon Code</p>
                  <p className="font-semibold text-green-600 mt-1">
                    {order.coupon_code}
                  </p>
                </div>
              )}

              <div>
                <p className="text-gray-500">User Account</p>
                <p className="font-medium text-gray-900 mt-1">
                  {order.user?.name || "Guest / Not available"}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-5">
              Order Summary
            </h2>

            <div className="space-y-4 text-sm">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <span className="text-gray-500">Order ID</span>
                <span className="font-semibold text-gray-900">#{order.id}</span>
              </div>

              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <span className="text-gray-500">Order Date</span>
                <span className="font-semibold text-gray-900">
                  {order.created_at
                    ? new Date(order.created_at).toLocaleDateString()
                    : "-"}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <span className="text-gray-500">Items</span>
                <span className="font-semibold text-gray-900">{itemCount}</span>
              </div>

              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <span className="text-gray-500">Status</span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColor(
                    order.status
                  )}`}
                >
                  {order.status}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <span className="text-gray-500">District</span>
                <span className="font-semibold text-gray-900 capitalize">
                  {order.district || "-"}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <span className="text-gray-500">Subtotal</span>
                <span className="font-semibold text-gray-900">
                  {fmt(order.subtotal)}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <span className="text-gray-500">Shipping Fee</span>
                <span className="font-semibold text-gray-900">
                  {fmt(order.shipping_fee)}
                </span>
              </div>

              {Number(order.discount_amount || 0) > 0 && (
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <span className="text-green-600">
                    Discount {order.coupon_code ? `(${order.coupon_code})` : ""}
                  </span>
                  <span className="font-bold text-green-600">
                    - {fmt(order.discount_amount)}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <span className="text-gray-500 text-base">Total Amount</span>
                <span className="text-2xl font-bold text-gray-900">
                  {fmt(order.total_amount)}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Admin Notes
            </h2>

            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Write admin note here..."
              className="w-full border border-gray-200 rounded-2xl p-3 text-sm outline-none focus:ring-2 focus:ring-black/10 min-h-[120px]"
            />

            <button
              onClick={saveAdminNote}
              disabled={savingNote}
              className="mt-4 w-full bg-black text-white py-2 rounded-2xl text-sm font-medium hover:bg-gray-800 transition disabled:opacity-70"
            >
              {savingNote ? "Saving..." : "Save Note"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}