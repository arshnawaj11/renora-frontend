import toast from "react-hot-toast";
import { motion } from "framer-motion";

/* 🌿 Renora Glow Effect */
const glowBox = {
  border: "1px solid rgba(98, 255, 31, 0.6)",
  background: "rgba(10,10,10,0.9)",
  color: "#EAEAEA",
  padding: "12px 18px",
  borderRadius: "16px",
  backdropFilter: "blur(12px)",
  boxShadow: "0 0 25px rgba(98,255,31,0.25)",
  display: "flex",
  alignItems: "center",
  gap: "10px",
  fontFamily: "Poppins, sans-serif",
  fontSize: "15px",
  letterSpacing: "0.3px",
};

/* ✅ Success Toast (Green Neon) */
export const renoraSuccess = (message) => {
  toast.custom(
    <motion.div
      initial={{ opacity: 0, scale: 0.8, y: -10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: -10 }}
      transition={{ duration: 0.3 }}
      style={{
        ...glowBox,
        borderColor: "#62FF1F",
        boxShadow: "0 0 20px rgba(98,255,31,0.4)",
      }}
    >
      <span style={{ fontSize: "20px" }}>🛍️</span>
      <span>{message}</span>
    </motion.div>
  );
};

/* ❌ Error Toast (Red Glow) */
export const renoraError = (message) => {
  toast.custom(
    <motion.div
      initial={{ opacity: 0, scale: 0.8, y: -10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      style={{
        ...glowBox,
        borderColor: "#FF3B3B",
        boxShadow: "0 0 20px rgba(255,59,59,0.4)",
      }}
    >
      <span style={{ fontSize: "20px" }}>⚠️</span>
      <span>{message}</span>
    </motion.div>
  );
};

/* 🧹 Custom Cart Clear Toast (Neutral Glow) */
export const renoraCustomClear = () => {
  toast.custom(
    <motion.div
      initial={{ opacity: 0, scale: 0.8, y: -10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      style={{
        ...glowBox,
        borderColor: "#ffffff33",
        boxShadow: "0 0 20px rgba(255,255,255,0.2)",
      }}
    >
      <span style={{ fontSize: "20px" }}>🧹</span>
      <div>
        <strong>Cart Cleared</strong>
        <div style={{ fontSize: "13px", opacity: "0.8" }}>
          All items removed successfully
        </div>
      </div>
    </motion.div>
  );
};
