import React, { useContext, useEffect, useMemo, useState } from "react";
import { CartContext } from "../context/CartContext";
import { Link, useNavigate } from "react-router-dom";

export default function Cart() {
  const { cart, removeFromCart, clearCart, updateCart } =
    useContext(CartContext);
  const navigate = useNavigate();

  const [storeSettings, setStoreSettings] = useState(null);
  const [promo, setPromo] = useState(null);
  const [couponCode, setCouponCode] = useState("");
  const [discountAmount, setDiscountAmount] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/store-settings")
      .then((res) => res.json())
      .then((data) => setStoreSettings(data || null))
      .catch((err) => console.error("Store settings error:", err));
  }, []);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/promo-settings")
      .then((res) => res.json())
      .then((data) => {
        setPromo(data || null);

        const autoCoupon = localStorage.getItem("renora_auto_coupon");

        if (autoCoupon) {
          setCouponCode(autoCoupon);
        } else if (data?.coupon_code) {
          setCouponCode(data.coupon_code);
        }
      })
      .catch((err) => console.error("Promo settings error:", err));
  }, []);

  const getOriginalPrice = (product) => Number(product.price || 0);
  const getUnitPrice = (product) =>
    Number(product.sale_price ?? product.price ?? 0);

  const summary = useMemo(() => {
    const subtotalBeforeDiscount = cart.reduce(
      (sum, item) =>
        sum + getOriginalPrice(item.product) * Number(item.quantity || 0),
      0
    );

    const subtotalAfterDiscount = cart.reduce(
      (sum, item) =>
        sum + getUnitPrice(item.product) * Number(item.quantity || 0),
      0
    );

    const discountTotal = subtotalBeforeDiscount - subtotalAfterDiscount;

    return {
      subtotalBeforeDiscount,
      subtotalAfterDiscount,
      discountTotal,
      total: subtotalAfterDiscount,
    };
  }, [cart]);

  const applyCoupon = async (code) => {
    if (!code.trim()) return;

    const token = localStorage.getItem("renoraToken");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setCouponLoading(true);

      const res = await fetch("http://127.0.0.1:8000/api/apply-coupon", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          subtotal: summary.total,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setAppliedCoupon(data.coupon);
        setDiscountAmount(Number(data.discount_amount || 0));
        setCouponCode(data.coupon.code);
        localStorage.removeItem("renora_auto_coupon");
      } else {
        setAppliedCoupon(null);
        setDiscountAmount(0);
        alert(data.message || "Invalid coupon");
      }
    } catch (err) {
      console.error("Coupon error:", err);
      alert("Failed to apply coupon");
    } finally {
      setCouponLoading(false);
    }
  };

  useEffect(() => {
    const autoCoupon = localStorage.getItem("renora_auto_coupon");

    if (autoCoupon && summary.total > 0 && !appliedCoupon && !couponLoading) {
      setCouponCode(autoCoupon);
      applyCoupon(autoCoupon);
    }
  }, [summary.total]);

  useEffect(() => {
    if (appliedCoupon) {
      setAppliedCoupon(null);
      setDiscountAmount(0);
      setCouponCode(promo?.coupon_code || "");
    }
  }, [summary.total]);

  const removeCoupon = () => {
    setCouponCode("");
    setAppliedCoupon(null);
    setDiscountAmount(0);
    localStorage.removeItem("renora_auto_coupon");
  };

  const freeShippingMinimum = Number(
    storeSettings?.free_shipping_minimum || 5000
  );

  const shippingFee = Number(storeSettings?.shipping_fee || 350);

  const deliveryFee = summary.total >= freeShippingMinimum ? 0 : shippingFee;
  const finalTotal = summary.total + deliveryFee - discountAmount;

  const remainingForFreeDelivery = Math.max(
    freeShippingMinimum - summary.total,
    0
  );

  const progress = Math.min((summary.total / freeShippingMinimum) * 100, 100);

  const freeDeliveryMessage =
    storeSettings?.free_delivery_message ||
    "Add LKR {amount} more to get FREE delivery 🚚";

  const finalFreeDeliveryMessage = freeDeliveryMessage.replace(
    "{amount}",
    remainingForFreeDelivery.toLocaleString()
  );

  const cartTrustText =
    storeSettings?.cart_trust_text ||
    "Secure checkout • Cash on delivery • Easy returns";

  const handleRemove = async (cartId) => {
    await removeFromCart(cartId);
  };

  const handleClear = async () => {
    await clearCart();
  };

  const handleQuantity = async (item, newQty) => {
    if (newQty < 1) return;
    await updateCart(item.id, newQty);
  };

  if (!cart || cart.length === 0) {
    return (
      <div className="min-h-screen bg-[#f6f6f6] flex flex-col justify-center items-center px-4">
        <div className="bg-white rounded-[28px] p-10 text-center shadow">
          <h2 className="text-3xl font-bold mb-3">Your Cart is Empty</h2>
          <p className="text-gray-500 mb-8">
            Looks like you haven’t added anything yet.
          </p>

          <Link
            to="/shop"
            className="bg-black text-white px-8 py-3 rounded-full hover:bg-[#62ff1f] hover:text-black"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f6f6] pt-24 pb-32 px-4">
      <div className="max-w-[1200px] mx-auto grid md:grid-cols-2 gap-8">
        <div>
          <h1 className="text-3xl font-bold mb-6">Your Cart</h1>

          {cart.map((item) => {
            const price = getUnitPrice(item.product);
            const qty = Number(item.quantity || 0);
            const total = price * qty;

            return (
              <div
                key={item.id}
                className="bg-white p-5 mb-4 rounded-2xl shadow flex gap-4"
              >
                <img
                  src={
                    item.product.images?.[0]?.image_path
                      ? `http://127.0.0.1:8000/storage/${item.product.images[0].image_path}`
                      : "/img/tshirt1.jpg"
                  }
                  alt={item.product.name}
                  className="w-24 h-24 object-contain"
                />

                <div className="flex-1">
                  <h2 className="font-bold">{item.product.name}</h2>

                  <p className="text-sm text-gray-500">
                    Size: {item.size} | Color: {item.color}
                  </p>

                  <p className="font-semibold mt-2">
                    LKR {total.toLocaleString()}
                  </p>

                  <div className="flex items-center mt-3 gap-3">
                    <button
                      onClick={() => handleQuantity(item, qty - 1)}
                      className="px-3 py-1 border rounded"
                    >
                      -
                    </button>

                    <span>{qty}</span>

                    <button
                      onClick={() => handleQuantity(item, qty + 1)}
                      className="px-3 py-1 border rounded"
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={() => handleRemove(item.id)}
                    className="text-red-500 text-sm mt-3"
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}

          <button onClick={handleClear} className="text-gray-500 text-sm mt-3">
            Clear Cart
          </button>

          <Link to="/shop" className="block mt-2 text-sm text-gray-500">
            Continue Shopping
          </Link>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow h-fit">
          <h2 className="text-xl font-bold mb-5">Order Summary</h2>

          <div className="mb-5 rounded-2xl border border-gray-200 bg-gray-50 p-4">
            {summary.total < freeShippingMinimum ? (
              <>
                <p className="text-sm text-gray-700 mb-3">
                  {finalFreeDeliveryMessage}
                </p>

                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-black transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </>
            ) : (
              <p className="text-green-600 text-sm font-semibold">
                🎉 You unlocked FREE delivery!
              </p>
            )}
          </div>

          <div className="mb-5">
            <p className="text-sm font-semibold mb-2">Coupon Code</p>

            <div className="flex gap-2">
              <input
                value={couponCode}
                disabled={!!appliedCoupon}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="RENORA10"
                className="w-full border border-gray-300 px-4 py-2 rounded-full text-sm outline-none focus:border-black disabled:bg-gray-100"
              />

              {appliedCoupon ? (
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="px-4 py-2 bg-red-100 text-red-600 rounded-full text-sm font-semibold"
                >
                  Remove
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => applyCoupon(couponCode)}
                  disabled={couponLoading}
                  className="px-4 py-2 bg-black text-white rounded-full text-sm font-semibold hover:bg-[#62ff1f] hover:text-black transition disabled:opacity-60"
                >
                  {couponLoading ? "..." : "Apply"}
                </button>
              )}
            </div>

            {appliedCoupon && (
              <p className="text-green-600 text-xs mt-2 font-medium">
                Coupon {appliedCoupon.code} applied successfully.
              </p>
            )}
          </div>

          <div className="flex justify-between mb-2">
            <span>Subtotal</span>
            <span>LKR {summary.subtotalBeforeDiscount.toLocaleString()}</span>
          </div>

          <div className="flex justify-between mb-2 text-green-600">
            <span>Product Discount</span>
            <span>- LKR {summary.discountTotal.toLocaleString()}</span>
          </div>

          {discountAmount > 0 && (
            <div className="flex justify-between text-green-600 mb-2">
              <span>
                Coupon Discount{" "}
                {appliedCoupon?.code ? `(${appliedCoupon.code})` : ""}
              </span>
              <span>- LKR {discountAmount.toLocaleString()}</span>
            </div>
          )}

          <div className="flex justify-between mb-2">
            <span>Shipping</span>
            <span>{deliveryFee === 0 ? "Free" : `LKR ${deliveryFee}`}</span>
          </div>

          <hr className="my-4" />

          <div className="flex justify-between text-lg font-bold">
            <span>Total</span>
            <span>LKR {Math.max(finalTotal, 0).toLocaleString()}</span>
          </div>

          <button
            onClick={() => navigate("/checkout")}
            className="w-full mt-6 bg-black text-white py-3 rounded-full hover:bg-[#62ff1f] hover:text-black"
          >
            Proceed to Checkout
          </button>

          <p className="text-xs text-gray-400 mt-4 text-center">
            {cartTrustText}
          </p>
        </div>
      </div>
    </div>
  );
}