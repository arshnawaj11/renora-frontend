import React, { createContext, useState, useEffect } from "react";

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  // ✅ Load cart from localStorage (or empty)
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem("renora_cart");
    return saved ? JSON.parse(saved) : [];
  });

  // ✅ Whenever cart changes, save it to localStorage
  useEffect(() => {
    localStorage.setItem("renora_cart", JSON.stringify(cart));
  }, [cart]);

  // ✅ Add to cart
  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.productId);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.productId
            ? { ...item, quantity: item.quantity + product.quantity }
            : item
        );
      }
      return [...prev, product];
    });
  };

  // ✅ Remove item
  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item.productId !== id));
  };

  // ✅ Clear all items
  const clearCart = () => {
    setCart([]);
    localStorage.removeItem("renora_cart");
  };

  // ✅ Count total items
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart, cartCount }}>
      {children}
    </CartContext.Provider>
  );
};
