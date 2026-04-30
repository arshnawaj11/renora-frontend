import React, { createContext, useContext, useState, useEffect } from "react";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import axios from "axios";

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  const getAuthData = () => {
    const token = localStorage.getItem("renoraToken");
    const user = localStorage.getItem("renoraUser");
    return { token, user };
  };

  const fetchWishlist = async () => {
    const { token, user } = getAuthData();

    if (!token || !user) {
      setWishlist([]);
      setLoading(false);
      return;
    }

    try {
      const response = await axios.get("http://127.0.0.1:8000/api/wishlist", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const formattedWishlist = response.data.map((item) => {
        const product = item.product;

        return {
          id: product.id,
          name: product.name,
          price: product.sale_price ? Number(product.sale_price) : Number(product.price),
          image: "/img/tshirt1.jpg",
          stock: product.sizes?.reduce((total, sizeItem) => total + sizeItem.stock, 0) || 0,
          description: product.description,
          sizes: product.sizes || [],
        };
      });

      setWishlist(formattedWishlist);
    } catch (error) {
      console.error("Error fetching wishlist:", error);
      setWishlist([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  const addToWishlist = async (product) => {
    const { token, user } = getAuthData();

    if (!token || !user) {
      toast.error("Please login first");
      return;
    }

    try {
      await axios.post(
        "http://127.0.0.1:8000/api/wishlist",
        {
          product_id: product.id,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!wishlist.find((item) => item.id === product.id)) {
        setWishlist((prev) => [...prev, product]);
      }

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
    } catch (error) {
      console.error("Error adding to wishlist:", error);
      toast.error("Failed to add to wishlist");
    }
  };

  const removeFromWishlist = async (id) => {
    const { token, user } = getAuthData();

    if (!token || !user) {
      toast.error("Please login first");
      return;
    }

    const removedItem = wishlist.find((item) => item.id === id);

    try {
      await axios.delete(`http://127.0.0.1:8000/api/wishlist/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setWishlist((prev) => prev.filter((item) => item.id !== id));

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
    } catch (error) {
      console.error("Error removing from wishlist:", error);
      toast.error("Failed to remove from wishlist");
    }
  };

  const clearWishlist = () => {
    setWishlist([]);
  };

  const isInWishlist = (id) => wishlist.some((item) => item.id === id);

  if (loading) return null;

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        addToWishlist,
        removeFromWishlist,
        isInWishlist,
        fetchWishlist,
        clearWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);