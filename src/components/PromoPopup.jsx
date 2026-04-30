import React, { useEffect, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";

export default function PromoPopup() {
  const [show, setShow] = useState(false);
  const [promo, setPromo] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPromo = async () => {
      try {
        const res = await axios.get("http://127.0.0.1:8000/api/promo-settings");

        if (!res.data?.popup_enabled) return;

        // ✅ only homepage
        if (window.location.pathname !== "/") return;

        // ✅ show once per day
        const today = new Date().toISOString().split("T")[0];
        const lastShown = localStorage.getItem("renora_promo_popup_date");

        if (lastShown === today) return;

        setPromo(res.data);

        // ✅ delay 3 seconds
        setTimeout(() => {
          setShow(true);
          localStorage.setItem("renora_promo_popup_date", today);
        }, 3000);
      } catch (err) {
        console.error("Promo popup error:", err);
      }
    };

    fetchPromo();
  }, []);

  const closePopup = () => setShow(false);

  const copyAndApply = async () => {
    if (!promo?.coupon_code) return;

    try {
      // copy
      await navigator.clipboard.writeText(promo.coupon_code);

      // save for auto apply
      localStorage.setItem("renora_auto_coupon", promo.coupon_code);
    } catch (err) {
      console.error("Copy failed", err);
    }

    closePopup();

    // go shop
    navigate("/shop");
  };

  return (
    <AnimatePresence>
      {show && promo && (
        <motion.div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 backdrop-blur-sm px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ scale: 0.85, opacity: 0, y: 40 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.85, opacity: 0, y: 40 }}
            transition={{ duration: 0.35 }}
            className="relative w-full max-w-md bg-white text-black rounded-[28px] p-6 shadow-2xl"
          >
            {/* CLOSE */}
            <button
              onClick={closePopup}
              className="absolute right-4 top-4 text-gray-400 hover:text-black text-xl"
            >
              ✕
            </button>

            {/* LABEL */}
            <p className="text-xs uppercase tracking-[0.3em] text-[#62ff1f] mb-2">
              Exclusive Offer
            </p>

            {/* TITLE */}
            <h2 className="text-2xl font-bold">
              {promo.popup_title || "Limited Offer"}
            </h2>

            {/* MESSAGE */}
            <p className="text-gray-500 mt-2 text-sm">
              {promo.popup_message || "Get discount now"}
            </p>

            {/* COUPON */}
            <div className="mt-5 border border-gray-200 rounded-2xl px-4 py-3 text-center bg-gray-50">
              <p className="text-xs text-gray-400 uppercase tracking-widest">
                Use Code
              </p>
              <p className="text-xl font-bold text-[#62ff1f] mt-1">
                {promo.coupon_code || "RENORA10"}
              </p>
            </div>

            {/* BUTTON */}
            <button
              onClick={copyAndApply}
              className="mt-5 w-full bg-black text-white py-3 rounded-full font-semibold hover:bg-[#62ff1f] hover:text-black transition"
            >
              Shop Now & Apply
            </button>

            {/* FOOT */}
            <p className="text-center text-xs text-gray-400 mt-3">
              Limited time offer
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}