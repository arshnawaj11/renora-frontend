import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";
import "aos/dist/aos.css";
import { Toaster } from "react-hot-toast";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <WishlistProvider>
      <CartProvider>
        <App />
        {/* ✅ Global Toaster */}
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 2500,
            style: {
              background:
                "linear-gradient(135deg, #000000 0%, #121212 40%, #1F1F1F 100%)",
              color: "#fff",
              border: "1px solid #62FF1F",
              borderRadius: "10px",
              padding: "10px 16px",
              fontFamily: "Poppins, sans-serif",
              boxShadow: "0 0 10px rgba(98, 255, 31, 0.3)",
            },
            success: {
              iconTheme: {
                primary: "#62FF1F",
                secondary: "#000",
              },
            },
            error: {
              iconTheme: {
                primary: "#ff4d4d",
                secondary: "#000",
              },
            },
          }}
        />
      </CartProvider>
    </WishlistProvider>
  </React.StrictMode>
);
