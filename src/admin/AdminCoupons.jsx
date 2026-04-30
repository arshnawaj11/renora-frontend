import React, { useEffect, useState } from "react";
import axios from "axios";

export default function AdminCoupons() {
  const token = localStorage.getItem("renoraToken");

  const emptyForm = {
    code: "",
    type: "percentage",
    value: "",
    min_order_amount: 0,
    expires_at: "",
    usage_limit: "",
    status: true,
  };

  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [promoLoading, setPromoLoading] = useState(false);

  const [promo, setPromo] = useState({
    popup_enabled: false,
    popup_title: "",
    popup_message: "",
    coupon_code: "",
    checkout_hint_enabled: false,
    checkout_hint_text: "",
  });

  const fetchCoupons = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/admin/coupons", {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      setCoupons(res.data || []);
    } catch (error) {
      alert(error.response?.data?.message || "Failed to load coupons");
    }
  };

  const fetchPromo = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/promo-settings");
      setPromo(res.data);
    } catch (error) {
      console.error(
        "Promo settings error:",
        error.response?.data || error.message
      );
    }
  };

  useEffect(() => {
    fetchCoupons();
    fetchPromo();
  }, []);

  const savePromo = async () => {
    try {
      setPromoLoading(true);

      await axios.put("http://127.0.0.1:8000/api/admin/promo-settings", promo, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      alert("Promo settings updated successfully");
      fetchPromo();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to save promo settings");
      console.error(error.response?.data || error.message);
    } finally {
      setPromoLoading(false);
    }
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const payload = {
        ...form,
        code: form.code.toUpperCase(),
        min_order_amount: Number(form.min_order_amount || 0),
        value: Number(form.value || 0),
        usage_limit: form.usage_limit ? Number(form.usage_limit) : null,
        expires_at: form.expires_at || null,
        status: Boolean(form.status),
      };

      if (editingId) {
        await axios.put(
          `http://127.0.0.1:8000/api/admin/coupons/${editingId}`,
          payload,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/json",
            },
          }
        );

        alert("Coupon updated successfully");
      } else {
        await axios.post("http://127.0.0.1:8000/api/admin/coupons", payload, {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        });

        alert("Coupon created successfully");
      }

      resetForm();
      fetchCoupons();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to save coupon");
      console.error(error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  const editCoupon = (coupon) => {
    setEditingId(coupon.id);
    setForm({
      code: coupon.code || "",
      type: coupon.type || "percentage",
      value: coupon.value || "",
      min_order_amount: coupon.min_order_amount || 0,
      expires_at: coupon.expires_at ? coupon.expires_at.substring(0, 10) : "",
      usage_limit: coupon.usage_limit || "",
      status: Boolean(coupon.status),
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteCoupon = async (id) => {
    if (!confirm("Are you sure you want to delete this coupon?")) return;

    try {
      await axios.delete(`http://127.0.0.1:8000/api/admin/coupons/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      fetchCoupons();
      alert("Coupon deleted");
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete coupon");
    }
  };

  const toggleStatus = async (coupon) => {
    try {
      const payload = {
        code: coupon.code,
        type: coupon.type,
        value: Number(coupon.value),
        min_order_amount: Number(coupon.min_order_amount || 0),
        expires_at: coupon.expires_at ? coupon.expires_at.substring(0, 10) : null,
        usage_limit: coupon.usage_limit,
        status: !coupon.status,
      };

      await axios.put(
        `http://127.0.0.1:8000/api/admin/coupons/${coupon.id}`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      fetchCoupons();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update status");
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.25em] text-gray-400 mb-2">
          Promotions
        </p>
        <h1 className="text-3xl font-bold text-gray-900">
          Coupons & Announcements
        </h1>
        <p className="text-gray-500 mt-1">
          Create coupons and control global announcement messages for customers.
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-3xl shadow-sm p-6 space-y-5">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">
            Global Announcement & Promo
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Control popup, top bar, and checkout messages shown to customers.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-gray-500 mb-1 block">
              Popup Enabled
            </label>
            <select
              value={promo.popup_enabled ? "1" : "0"}
              onChange={(e) =>
                setPromo({ ...promo, popup_enabled: e.target.value === "1" })
              }
              className="w-full border border-gray-300 rounded-2xl px-4 py-3 outline-none focus:border-black bg-white"
            >
              <option value="1">ON</option>
              <option value="0">OFF</option>
            </select>
          </div>

          <div>
            <label className="text-sm text-gray-500 mb-1 block">
              Coupon Code
            </label>
            <input
              type="text"
              value={promo.coupon_code || ""}
              onChange={(e) =>
                setPromo({
                  ...promo,
                  coupon_code: e.target.value.toUpperCase(),
                })
              }
              placeholder="RENORA10"
              className="w-full border border-gray-300 rounded-2xl px-4 py-3 outline-none focus:border-black"
            />
          </div>
        </div>

        <div>
          <label className="text-sm text-gray-500 mb-1 block">
            Popup Title
          </label>
          <input
            type="text"
            value={promo.popup_title || ""}
            onChange={(e) =>
              setPromo({ ...promo, popup_title: e.target.value })
            }
            placeholder="Limited Drop Offer"
            className="w-full border border-gray-300 rounded-2xl px-4 py-3 outline-none focus:border-black"
          />
        </div>

        <div>
          <label className="text-sm text-gray-500 mb-1 block">
            Popup Message
          </label>
          <textarea
            value={promo.popup_message || ""}
            onChange={(e) =>
              setPromo({ ...promo, popup_message: e.target.value })
            }
            placeholder="Get 10% OFF your first order."
            className="w-full border border-gray-300 rounded-2xl px-4 py-3 outline-none focus:border-black min-h-[100px]"
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-gray-500 mb-1 block">
              Enable Announcement Bar
            </label>
            <select
              value={promo.checkout_hint_enabled ? "1" : "0"}
              onChange={(e) =>
                setPromo({
                  ...promo,
                  checkout_hint_enabled: e.target.value === "1",
                })
              }
              className="w-full border border-gray-300 rounded-2xl px-4 py-3 outline-none focus:border-black bg-white"
            >
              <option value="1">ON</option>
              <option value="0">OFF</option>
            </select>
          </div>

          <div>
            <label className="text-sm text-gray-500 mb-1 block">
              Top Bar / Announcement Message
            </label>
            <input
              type="text"
              value={promo.checkout_hint_text || ""}
              onChange={(e) =>
                setPromo({
                  ...promo,
                  checkout_hint_text: e.target.value,
                })
              }
              placeholder="🎄 Christmas Sale — Use XMAS10 | 🚚 Free delivery above LKR 5000"
              className="w-full border border-gray-300 rounded-2xl px-4 py-3 outline-none focus:border-black"
            />
          </div>
        </div>

        <div className="rounded-2xl bg-black text-white p-5">
          <p className="text-xs uppercase tracking-[0.25em] text-[#62ff1f] mb-2">
            Customer Preview
          </p>

          <div className="mb-4 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm">
            <span className="font-bold text-[#62ff1f]">Announcement: </span>
            {promo.checkout_hint_text ||
              "🎄 Christmas Sale — Use XMAS10 | 🚚 Free delivery above LKR 5000"}
          </div>

          <h3 className="text-xl font-bold">
            {promo.popup_title || "Limited Drop Offer"}
          </h3>
          <p className="text-white/70 mt-2">
            {promo.popup_message || "Get 10% OFF your first order."}
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#62ff1f]/40 px-4 py-2 text-sm">
            Code:{" "}
            <span className="font-bold text-[#62ff1f]">
              {promo.coupon_code || "RENORA10"}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={savePromo}
          disabled={promoLoading}
          className="bg-black text-white px-6 py-3 rounded-full font-semibold hover:bg-[#62ff1f] hover:text-black transition disabled:opacity-60"
        >
          {promoLoading ? "Saving..." : "Save Promo Settings"}
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-gray-200 rounded-3xl shadow-sm p-6 space-y-5"
      >
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold">
            {editingId ? "Edit Coupon" : "Create Coupon"}
          </h2>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-sm px-4 py-2 rounded-full border border-gray-200 hover:bg-gray-50"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="text-sm text-gray-500 mb-1 block">
              Coupon Code
            </label>
            <input
              type="text"
              required
              value={form.code}
              onChange={(e) =>
                setForm({ ...form, code: e.target.value.toUpperCase() })
              }
              placeholder="RENORA10"
              className="w-full border border-gray-300 rounded-2xl px-4 py-3 outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="text-sm text-gray-500 mb-1 block">Type</label>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="w-full border border-gray-300 rounded-2xl px-4 py-3 outline-none focus:border-black bg-white"
            >
              <option value="percentage">Percentage</option>
              <option value="fixed">Fixed Amount</option>
            </select>
          </div>

          <div>
            <label className="text-sm text-gray-500 mb-1 block">
              Value {form.type === "percentage" ? "(%)" : "(LKR)"}
            </label>
            <input
              type="number"
              required
              min="1"
              value={form.value}
              onChange={(e) => setForm({ ...form, value: e.target.value })}
              placeholder={form.type === "percentage" ? "10" : "500"}
              className="w-full border border-gray-300 rounded-2xl px-4 py-3 outline-none focus:border-black"
            />
          </div>
        </div>

        <div className="grid md:grid-cols-4 gap-4">
          <div>
            <label className="text-sm text-gray-500 mb-1 block">
              Min Order Amount
            </label>
            <input
              type="number"
              min="0"
              value={form.min_order_amount}
              onChange={(e) =>
                setForm({ ...form, min_order_amount: e.target.value })
              }
              className="w-full border border-gray-300 rounded-2xl px-4 py-3 outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="text-sm text-gray-500 mb-1 block">
              Expiry Date
            </label>
            <input
              type="date"
              value={form.expires_at}
              onChange={(e) =>
                setForm({ ...form, expires_at: e.target.value })
              }
              className="w-full border border-gray-300 rounded-2xl px-4 py-3 outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="text-sm text-gray-500 mb-1 block">
              Usage Limit
            </label>
            <input
              type="number"
              min="1"
              value={form.usage_limit}
              onChange={(e) =>
                setForm({ ...form, usage_limit: e.target.value })
              }
              placeholder="Optional"
              className="w-full border border-gray-300 rounded-2xl px-4 py-3 outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="text-sm text-gray-500 mb-1 block">Status</label>
            <select
              value={form.status ? "1" : "0"}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value === "1" })
              }
              className="w-full border border-gray-300 rounded-2xl px-4 py-3 outline-none focus:border-black bg-white"
            >
              <option value="1">Active</option>
              <option value="0">Inactive</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-black text-white px-6 py-3 rounded-full font-semibold hover:bg-[#62ff1f] hover:text-black transition disabled:opacity-60"
        >
          {loading
            ? "Saving..."
            : editingId
            ? "Update Coupon"
            : "Create Coupon"}
        </button>
      </form>

      <div className="bg-white border border-gray-200 rounded-3xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-xl font-semibold">Coupon List</h2>
        </div>

        {coupons.length === 0 ? (
          <div className="p-6 text-gray-500">No coupons created yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="text-left p-4">Code</th>
                  <th className="text-left p-4">Type</th>
                  <th className="text-left p-4">Value</th>
                  <th className="text-left p-4">Min Order</th>
                  <th className="text-left p-4">Expiry</th>
                  <th className="text-left p-4">Usage</th>
                  <th className="text-left p-4">Status</th>
                  <th className="text-right p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {coupons.map((coupon) => (
                  <tr key={coupon.id} className="border-t border-gray-100">
                    <td className="p-4 font-bold text-gray-900">
                      {coupon.code}
                    </td>

                    <td className="p-4 capitalize">{coupon.type}</td>

                    <td className="p-4">
                      {coupon.type === "percentage"
                        ? `${coupon.value}%`
                        : `LKR ${Number(coupon.value).toLocaleString()}`}
                    </td>

                    <td className="p-4">
                      LKR{" "}
                      {Number(coupon.min_order_amount || 0).toLocaleString()}
                    </td>

                    <td className="p-4">
                      {coupon.expires_at
                        ? coupon.expires_at.substring(0, 10)
                        : "No expiry"}
                    </td>

                    <td className="p-4">
                      {coupon.used_count || 0}
                      {coupon.usage_limit ? ` / ${coupon.usage_limit}` : ""}
                    </td>

                    <td className="p-4">
                      <button
                        onClick={() => toggleStatus(coupon)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          coupon.status
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {coupon.status ? "Active" : "Inactive"}
                      </button>
                    </td>

                    <td className="p-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => editCoupon(coupon)}
                          className="px-3 py-1.5 rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => deleteCoupon(coupon.id)}
                          className="px-3 py-1.5 rounded-full bg-red-100 text-red-600 hover:bg-red-200"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}