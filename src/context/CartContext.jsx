import React, { createContext, useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);

  const getAuthData = () => {
    const token = localStorage.getItem("renoraToken");
    const user = localStorage.getItem("renoraUser");
    return { token, user };
  };

  const fetchCart = async () => {
    const { token, user } = getAuthData();

    if (!token || !user) {
      setCart([]);
      setLoading(false);
      return;
    }

    try {
      const res = await axios.get("http://127.0.0.1:8000/api/cart", {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      setCart(res.data);
    } catch (error) {
      console.error("Fetch cart error:", error.response?.data || error.message);
      setCart([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const addToCart = async (productId, size, color, quantity = 1) => {
    const { token, user } = getAuthData();

    if (!token || !user) {
      toast.error("Please login first");
      return false;
    }

    if (!size) {
      toast.error("Please select a size");
      return false;
    }

    if (!color) {
      toast.error("Please select a color");
      return false;
    }

    if (quantity < 1) {
      toast.error("Quantity must be at least 1");
      return false;
    }

    try {
      await axios.post(
        "http://127.0.0.1:8000/api/cart",
        {
          product_id: productId,
          size,
          color,
          quantity,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      await fetchCart();
      toast.success("Added to cart");
      return true;
    } catch (error) {
      console.error("Add to cart error:", error.response?.data || error.message);
      toast.error(error.response?.data?.message || "Failed to add to cart");
      return false;
    }
  };

  const removeFromCart = async (cartId) => {
    const { token } = getAuthData();

    if (!token) return false;

    try {
      await axios.delete(`http://127.0.0.1:8000/api/cart/${cartId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      await fetchCart();
      toast.success("Removed from cart");
      return true;
    } catch (error) {
      console.error("Remove cart error:", error.response?.data || error.message);
      toast.error("Failed to remove item");
      return false;
    }
  };

  const updateCartQuantity = async (cartId, quantity) => {
    const { token } = getAuthData();

    if (!token) return false;

    if (quantity < 1) return false;

    try {
      await axios.put(
        `http://127.0.0.1:8000/api/cart/${cartId}`,
        { quantity },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      await fetchCart();
      return true;
    } catch (error) {
      console.error("Update cart error:", error.response?.data || error.message);
      toast.error("Failed to update quantity");
      return false;
    }
  };

  const clearCart = async () => {
    const { token } = getAuthData();

    if (!token) {
      setCart([]);
      return;
    }

    try {
      for (const item of cart) {
        await axios.delete(`http://127.0.0.1:8000/api/cart/${item.id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        });
      }

      setCart([]);
      toast.success("Cart cleared");
    } catch (error) {
      console.error("Clear cart error:", error.response?.data || error.message);
      toast.error("Failed to clear cart");
    }
  };

  const cartCount = cart.reduce((sum, item) => sum + Number(item.quantity || 0), 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        fetchCart,
        addToCart,
        removeFromCart,
        updateCart: updateCartQuantity,
        updateCartQuantity,
        clearCart,
        cartCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};