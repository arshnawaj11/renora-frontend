import React, { createContext, useContext, useState, useEffect } from "react";
import toast from "react-hot-toast";
import { motion } from "framer-motion"; // ✅ Import motion

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedWishlist = localStorage.getItem("wishlist");
    if (storedWishlist) {
      try {
        setWishlist(JSON.parse(storedWishlist));
      } catch (e) {
        console.error("Error parsing wishlist data:", e);
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!loading) {
      localStorage.setItem("wishlist", JSON.stringify(wishlist));
    }
  }, [wishlist, loading]);

  const addToWishlist = (product) => {
    if (!wishlist.find((item) => item.id === product.id)) {
      setWishlist([...wishlist, product]);

      toast.custom(() => (
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -30 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "12px 18px",
            borderRadius: "12px",
            background: "rgba(10,10,10,0.9)",
            color: "#fff",
            border: "1px solid #62FF1F",
            boxShadow: "0 0 20px rgba(98,255,31,0.45)",
            fontFamily: "Poppins, sans-serif",
            backdropFilter: "blur(6px)",
          }}
        >
          <span style={{ fontSize: 18 }}>💚</span>
          <div>
            <div style={{ fontWeight: 700 }}>Added to Wishlist</div>
            <div style={{ fontSize: 12, opacity: 0.8 }}>{product.name}</div>
          </div>
        </motion.div>
      ));
    }
  };

  const removeFromWishlist = (id) => {
    const removedItem = wishlist.find((item) => item.id === id);
    setWishlist(wishlist.filter((item) => item.id !== id));

    if (removedItem) {
      toast.custom(() => (
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -30 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "12px 18px",
            borderRadius: "12px",
            background: "rgba(10,10,10,0.9)",
            color: "#fff",
            border: "1px solid #ff4d4d",
            boxShadow: "0 0 20px rgba(255,77,77,0.4)",
            fontFamily: "Poppins, sans-serif",
            backdropFilter: "blur(6px)",
          }}
        >
          <span style={{ fontSize: 18 }}>💔</span>
          <div>
            <div style={{ fontWeight: 700 }}>Removed from Wishlist</div>
            <div style={{ fontSize: 12, opacity: 0.8 }}>{removedItem.name}</div>
          </div>
        </motion.div>
      ));
    }
  };

  const isInWishlist = (id) => wishlist.some((item) => item.id === id);

  if (loading) return null;

  return (
    <WishlistContext.Provider
      value={{ wishlist, addToWishlist, removeFromWishlist, isInWishlist }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
