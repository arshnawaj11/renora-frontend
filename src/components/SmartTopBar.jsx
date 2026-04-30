import React, { useEffect, useState } from "react";
import axios from "axios";

export default function SmartTopBar() {
  const [promo, setPromo] = useState(null);
  const [visible, setVisible] = useState(true);
  const [showOnScroll, setShowOnScroll] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/api/promo-settings")
      .then((res) => setPromo(res.data || null))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY < 20) {
        setShowOnScroll(true);
      } else if (currentScrollY > lastScrollY) {
        setShowOnScroll(false);
      } else {
        setShowOnScroll(true);
      }

      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  const closeTopBar = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setVisible(false);
  };

  if (!promo || !promo.checkout_hint_enabled || !visible) return null;

  return (
    <div
      className={`relative z-[9999] w-full transition-all duration-300 overflow-hidden ${
        showOnScroll ? "max-h-[32px] opacity-100" : "max-h-0 opacity-0"
      }`}
    >
      {/* 🔥 LIGHT GLASS */}
      <div className="backdrop-blur-md bg-white/30 border-b border-white/40 shadow-sm">
        <div className="relative max-w-[1200px] mx-auto px-6 h-[32px] flex items-center justify-center">

          {/* TEXT */}
          <p className="text-[11px] text-black font-medium tracking-wide truncate pr-6">
            {promo.checkout_hint_text || "Free shipping message"}
          </p>

          {/* CLOSE */}
          <button
            onClick={closeTopBar}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-black/50 hover:text-black text-xs"
          >
            ✕
          </button>

        </div>
      </div>
    </div>
  );
}