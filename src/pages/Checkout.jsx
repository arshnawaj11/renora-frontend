import React, { useContext, useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { CartContext } from "../context/CartContext";
import axios from "axios";
import toast from "react-hot-toast";

export default function Checkout() {
  const { cart, fetchCart } = useContext(CartContext);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [couponLoading, setCouponLoading] = useState(false);
  const [zones, setZones] = useState([]);
  const [promo, setPromo] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [saveAddress, setSaveAddress] = useState(false);

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [discountAmount, setDiscountAmount] = useState(0);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    district: "",
    postal: "",
    payment: "COD",
  });

  const subtotal = useMemo(
    () =>
      cart.reduce(
        (sum, item) =>
          sum +
          Number(item.product.sale_price ?? item.product.price) *
            Number(item.quantity),
        0
      ),
    [cart]
  );

  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/api/shipping-zones")
      .then((res) => setZones(res.data || []))
      .catch((err) => console.error("Shipping zones error:", err));
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("renoraToken");
    if (!token) return;

    axios
      .get("http://127.0.0.1:8000/api/addresses", {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      })
      .then((res) => {
        const list = res.data || [];
        setAddresses(list);

        const defaultAddress = list.find((a) => a.is_default);

        if (defaultAddress) {
          setForm((prev) => ({
            ...prev,
            name: defaultAddress.full_name || "",
            phone: defaultAddress.phone || "",
            address: defaultAddress.address_line || "",
            city: defaultAddress.city || "",
            postal: defaultAddress.postal_code || "",
          }));
        }
      })
      .catch((err) => console.error("Address fetch error:", err));
  }, []);

  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/api/promo-settings")
      .then((res) => {
        setPromo(res.data || null);

        const autoCoupon = localStorage.getItem("renora_auto_coupon");

        if (autoCoupon) {
          setCouponCode(autoCoupon);
        } else if (res.data?.coupon_code) {
          setCouponCode(res.data.coupon_code);
        }
      })
      .catch((err) => console.error("Promo settings error:", err));
  }, []);

  const selectedZone = zones.find(
    (zone) => zone.district_name === form.district
  );

  const shipping = selectedZone ? Number(selectedZone.shipping_fee) : 0;
  const grandTotal = subtotal + shipping - discountAmount;

  const applyCouponCode = async (code) => {
    if (!code.trim()) {
      toast.error("Enter coupon code");
      return;
    }

    const token = localStorage.getItem("renoraToken");

    if (!token) {
      toast.error("Please login first");
      return;
    }

    try {
      setCouponLoading(true);

      const res = await axios.post(
        "http://127.0.0.1:8000/api/apply-coupon",
        {
          code: code.trim().toUpperCase(),
          subtotal: subtotal,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      setAppliedCoupon(res.data.coupon);
      setDiscountAmount(Number(res.data.discount_amount || 0));
      toast.success(res.data.message || "Coupon applied");

      localStorage.removeItem("renora_auto_coupon");
    } catch (error) {
      setAppliedCoupon(null);
      setDiscountAmount(0);
      toast.error(error.response?.data?.message || "Invalid coupon");
    } finally {
      setCouponLoading(false);
    }
  };

  const handleApplyCoupon = async () => {
    await applyCouponCode(couponCode);
  };

  useEffect(() => {
    const autoCoupon = localStorage.getItem("renora_auto_coupon");

    if (autoCoupon && subtotal > 0 && !appliedCoupon && !couponLoading) {
      setCouponCode(autoCoupon);
      applyCouponCode(autoCoupon);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotal]);

  useEffect(() => {
    if (appliedCoupon) {
      setAppliedCoupon(null);
      setDiscountAmount(0);
      setCouponCode(promo?.coupon_code || "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotal]);

  const removeCoupon = () => {
    setCouponCode("");
    setAppliedCoupon(null);
    setDiscountAmount(0);
    localStorage.removeItem("renora_auto_coupon");
    toast.success("Coupon removed");
  };

  const handleAddressSelect = (id) => {
    const selected = addresses.find((a) => a.id === Number(id));

    if (!selected) return;

    setForm((prev) => ({
      ...prev,
      name: selected.full_name || "",
      phone: selected.phone || "",
      address: selected.address_line || "",
      city: selected.city || "",
      postal: selected.postal_code || "",
    }));

    setSaveAddress(false);
  };

  const saveCheckoutAddress = async (token) => {
    if (!saveAddress) return;

    try {
      const res = await axios.post(
        "http://127.0.0.1:8000/api/addresses",
        {
          full_name: form.name,
          phone: form.phone,
          address_line: form.address,
          city: form.city,
          postal_code: form.postal,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      const savedAddress = res.data;

      if (savedAddress?.id) {
        await axios.put(
          `http://127.0.0.1:8000/api/addresses/${savedAddress.id}/default`,
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/json",
            },
          }
        );
      }

      toast.success("Address saved as default");
    } catch (err) {
      console.error("Address save error:", err.response?.data || err.message);
      toast.error("Address save failed, but order will continue");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (cart.length === 0) {
      toast.error("Cart is empty");
      return;
    }

    if (!form.district) {
      toast.error("Please select your district");
      return;
    }

    const token = localStorage.getItem("renoraToken");

    if (!token) {
      toast.error("Please login first");
      return;
    }

    try {
      setLoading(true);

      await saveCheckoutAddress(token);

      const res = await axios.post(
        "http://127.0.0.1:8000/api/orders",
        {
          full_name: form.name,
          phone: form.phone,
          address: `${form.address}, ${form.city}, ${form.district}, ${form.postal}`,
          district: form.district,
          subtotal: subtotal,
          shipping_fee: shipping,
          discount_amount: discountAmount,
          coupon_code: appliedCoupon ? appliedCoupon.code : null,
          total_amount: grandTotal,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      toast.success("Order placed 🎉");

      await fetchCart();

      navigate("/order-success", {
        state: {
          orderId: res.data.order_id,
          customerName: form.name,
          email: form.email,
          phone: form.phone,
          subtotal: subtotal,
          shippingFee: shipping,
          discountAmount: discountAmount,
          couponCode: appliedCoupon ? appliedCoupon.code : null,
          totalAmount: grandTotal,
          district: form.district,
        },
      });
    } catch (error) {
      console.error(error.response?.data || error.message);
      toast.error(error.response?.data?.message || "Order failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f6f6] pt-24 pb-32 px-4 text-gray-900">
      <div className="max-w-[1200px] mx-auto">
        <div className="mb-10">
          <p className="text-xs uppercase tracking-[0.3em] text-gray-400 mb-3">
            Secure Checkout
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold">
            Complete Your Order
          </h1>
          <p className="text-gray-500 mt-2 text-sm sm:text-base">
            Fill in your delivery details and confirm your order.
          </p>
        </div>

        <div className="grid lg:grid-cols-[1fr_380px] gap-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-gray-200 rounded-[28px] p-6 sm:p-8 shadow-sm"
          >
            <h2 className="text-xl font-semibold mb-6">
              Delivery Information
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              {addresses.length > 0 && (
                <div>
                  <label className="text-sm text-gray-500 mb-1 block">
                    Saved Addresses
                  </label>

                  <select
                    onChange={(e) => handleAddressSelect(e.target.value)}
                    className="w-full border border-gray-300 rounded-full px-5 py-3 focus:border-black outline-none bg-white"
                  >
                    <option value="">Select saved address</option>

                    {addresses.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.full_name} - {a.city}
                        {a.is_default ? " (Default)" : ""}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-500 mb-1 block">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) =>
                      setForm({ ...form, name: e.target.value })
                    }
                    className="w-full border border-gray-300 rounded-full px-5 py-3 focus:border-black outline-none"
                  />
                </div>

                <div>
                  <label className="text-sm text-gray-500 mb-1 block">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    className="w-full border border-gray-300 rounded-full px-5 py-3 focus:border-black outline-none"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-500 mb-1 block">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    required
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    className="w-full border border-gray-300 rounded-full px-5 py-3 focus:border-black outline-none"
                  />
                </div>

                <div>
                  <label className="text-sm text-gray-500 mb-1 block">
                    City
                  </label>
                  <input
                    type="text"
                    required
                    value={form.city}
                    onChange={(e) =>
                      setForm({ ...form, city: e.target.value })
                    }
                    className="w-full border border-gray-300 rounded-full px-5 py-3 focus:border-black outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm text-gray-500 mb-1 block">
                  Address
                </label>
                <input
                  type="text"
                  required
                  value={form.address}
                  onChange={(e) =>
                    setForm({ ...form, address: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-full px-5 py-3 focus:border-black outline-none"
                />
              </div>

              <div>
                <label className="text-sm text-gray-500 mb-1 block">
                  District
                </label>
                <select
                  required
                  value={form.district}
                  onChange={(e) =>
                    setForm({ ...form, district: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-full px-5 py-3 focus:border-black outline-none bg-white"
                >
                  <option value="">Select District</option>
                  {zones.map((zone) => (
                    <option key={zone.id} value={zone.district_name}>
                      {zone.district_name} - LKR {zone.shipping_fee}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm text-gray-500 mb-1 block">
                  Postal Code
                </label>
                <input
                  type="text"
                  value={form.postal}
                  onChange={(e) =>
                    setForm({ ...form, postal: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-full px-5 py-3 focus:border-black outline-none"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  checked={saveAddress}
                  onChange={(e) => setSaveAddress(e.target.checked)}
                  className="w-4 h-4"
                />

                <label className="text-sm text-gray-600">
                  Save this address as my default address
                </label>
              </div>

              <div className="mt-6">
                <p className="text-sm font-semibold mb-2">Payment Method</p>

                <div className="bg-[#f7f7f7] px-4 py-3 rounded-full text-sm">
                  Cash on Delivery (COD)
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-6 bg-black text-white py-3 rounded-full font-semibold hover:bg-[#62ff1f] hover:text-black transition disabled:opacity-70"
              >
                {loading ? "Placing Order..." : "Place Order"}
              </button>
            </form>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white border border-gray-200 rounded-[28px] p-6 shadow-sm h-fit sticky top-24"
          >
            <h2 className="text-xl font-semibold mb-5">Order Summary</h2>

            {cart.map((item) => {
              const itemPrice = Number(
                item.product.sale_price ?? item.product.price
              );

              return (
                <div
                  key={item.id}
                  className="flex justify-between mb-4 text-sm gap-3 border-b border-gray-100 pb-4 last:border-b-0"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-black">
                      {item.product.name}
                    </p>

                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                      <span>Size: {item.size || "-"}</span>
                      <span>|</span>
                      <span className="capitalize">
                        Color: {item.color || "-"}
                      </span>
                      <span>|</span>
                      <span>Qty: {item.quantity}</span>
                    </div>
                  </div>

                  <p className="font-semibold whitespace-nowrap">
                    LKR {(itemPrice * Number(item.quantity)).toLocaleString()}
                  </p>
                </div>
              );
            })}

            <hr className="my-4" />

            <div className="mb-5">
              {promo?.checkout_hint_enabled && (
                <div className="mb-3 rounded-2xl bg-black px-4 py-3 text-sm text-white">
                  {promo.checkout_hint_text || "Use coupon code to save today."}
                </div>
              )}

              <p className="text-sm font-semibold mb-2">Coupon Code</p>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  disabled={!!appliedCoupon}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="RENORA10"
                  className="w-full border border-gray-300 rounded-full px-4 py-2 text-sm outline-none focus:border-black disabled:bg-gray-100"
                />

                {appliedCoupon ? (
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="px-4 py-2 rounded-full text-sm font-semibold bg-red-100 text-red-600"
                  >
                    Remove
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    disabled={couponLoading}
                    className="px-4 py-2 rounded-full text-sm font-semibold bg-black text-white hover:bg-[#62ff1f] hover:text-black transition disabled:opacity-60"
                  >
                    {couponLoading ? "..." : "Apply"}
                  </button>
                )}
              </div>

              {appliedCoupon && (
                <p className="mt-2 text-xs text-green-600 font-medium">
                  Coupon {appliedCoupon.code} applied successfully.
                </p>
              )}
            </div>

            <div className="flex justify-between mb-2">
              <span>Subtotal</span>
              <span>LKR {subtotal.toLocaleString()}</span>
            </div>

            <div className="flex justify-between text-gray-500 mb-2">
              <span>Shipping</span>
              <span>
                {form.district
                  ? `LKR ${shipping.toLocaleString()}`
                  : "Select district"}
              </span>
            </div>

            {discountAmount > 0 && (
              <div className="flex justify-between text-green-600 mb-4">
                <span>Discount</span>
                <span>- LKR {discountAmount.toLocaleString()}</span>
              </div>
            )}

            <div className="flex justify-between text-lg font-bold">
              <span>Total</span>
              <span>LKR {grandTotal.toLocaleString()}</span>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}