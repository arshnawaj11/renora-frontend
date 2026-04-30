import React, { useEffect, useState } from "react";
import axios from "axios";
import { Settings } from "lucide-react";

export default function AdminStoreSettings() {
  const token = localStorage.getItem("token");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    shipping_fee: 350,
    free_shipping_minimum: 5000,
    cart_trust_text: "Secure checkout • Cash on delivery • Easy returns",
    free_delivery_message: "Add LKR {amount} more to get FREE delivery 🚚",
    product_badge_1: "Premium Quality",
    product_badge_2: "Fast Delivery",
    product_badge_3: "Easy Returns",
    size_guide_text:
      "Size Guide: S / M / L / XL. Choose your normal fit, or size up for an oversized streetwear look.",
    shipping_info_text:
      "Orders are processed within 1-2 business days. Delivery time may vary by location.",
    return_info_text:
      "Return or exchange is accepted within 7 days if the product is unused and in original condition.",
  });

  const fetchSettings = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/store-settings");

      if (res.data) {
        setForm((prev) => ({
          ...prev,
          ...res.data,
        }));
      }
    } catch (err) {
      console.error("Settings fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]:
        name === "shipping_fee" || name === "free_shipping_minimum"
          ? Number(value)
          : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      await axios.put("http://127.0.0.1:8000/api/admin/store-settings", form, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      alert("Store settings updated successfully");
    } catch (err) {
      console.error("Settings save error:", err);
      alert("Failed to update settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-gray-500">Loading store settings...</div>;
  }

  return (
    <div>
      <div className="mb-8 flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-black text-[#62ff1f] flex items-center justify-center">
          <Settings size={22} />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-black">Store Settings</h1>
          <p className="text-gray-500 text-sm">
            Control shipping fees, cart text, product badges, and size guide.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 space-y-8"
      >
        {/* CART SETTINGS */}
        <div>
          <h2 className="text-xl font-bold mb-4">Cart & Shipping Settings</h2>

          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold mb-2">
                Shipping Fee
              </label>
              <input
                type="number"
                name="shipping_fee"
                value={form.shipping_fee}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-2xl px-4 py-3 outline-none focus:border-[#62ff1f]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">
                Free Shipping Minimum
              </label>
              <input
                type="number"
                name="free_shipping_minimum"
                value={form.free_shipping_minimum}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-2xl px-4 py-3 outline-none focus:border-[#62ff1f]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold mb-2">
                Cart Trust Text
              </label>
              <input
                type="text"
                name="cart_trust_text"
                value={form.cart_trust_text || ""}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-2xl px-4 py-3 outline-none focus:border-[#62ff1f]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold mb-2">
                Free Delivery Message
              </label>
              <input
                type="text"
                name="free_delivery_message"
                value={form.free_delivery_message || ""}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-2xl px-4 py-3 outline-none focus:border-[#62ff1f]"
              />
              <p className="text-xs text-gray-400 mt-2">
                Use {"{amount}"} where remaining amount should appear.
              </p>
            </div>
          </div>
        </div>

        {/* PRODUCT SETTINGS */}
        <div>
          <h2 className="text-xl font-bold mb-4">Product Page Settings</h2>

          <div className="grid md:grid-cols-3 gap-5">
            <div>
              <label className="block text-sm font-semibold mb-2">
                Badge 1
              </label>
              <input
                type="text"
                name="product_badge_1"
                value={form.product_badge_1 || ""}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-2xl px-4 py-3 outline-none focus:border-[#62ff1f]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">
                Badge 2
              </label>
              <input
                type="text"
                name="product_badge_2"
                value={form.product_badge_2 || ""}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-2xl px-4 py-3 outline-none focus:border-[#62ff1f]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">
                Badge 3
              </label>
              <input
                type="text"
                name="product_badge_3"
                value={form.product_badge_3 || ""}
                onChange={handleChange}
                className="w-full border border-gray-200 rounded-2xl px-4 py-3 outline-none focus:border-[#62ff1f]"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-sm font-semibold mb-2">
                Size Guide Text
              </label>
              <textarea
                name="size_guide_text"
                value={form.size_guide_text || ""}
                onChange={handleChange}
                rows="3"
                className="w-full border border-gray-200 rounded-2xl px-4 py-3 outline-none focus:border-[#62ff1f]"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-sm font-semibold mb-2">
                Shipping Info Text
              </label>
              <textarea
                name="shipping_info_text"
                value={form.shipping_info_text || ""}
                onChange={handleChange}
                rows="3"
                className="w-full border border-gray-200 rounded-2xl px-4 py-3 outline-none focus:border-[#62ff1f]"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-sm font-semibold mb-2">
                Return Info Text
              </label>
              <textarea
                name="return_info_text"
                value={form.return_info_text || ""}
                onChange={handleChange}
                rows="3"
                className="w-full border border-gray-200 rounded-2xl px-4 py-3 outline-none focus:border-[#62ff1f]"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-8 py-3 rounded-full bg-black text-white font-semibold hover:bg-[#62ff1f] hover:text-black transition disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </form>
    </div>
  );
}