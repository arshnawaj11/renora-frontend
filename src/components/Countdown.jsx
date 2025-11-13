import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function Countdown({ targetDate }) {
  const calculateTimeLeft = () => {
    const now = new Date().getTime();
    const target = new Date(targetDate).getTime();
    const diff = target - now;

    if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, live: true };

    return {
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((diff / (1000 * 60)) % 60),
      seconds: Math.floor((diff / 1000) % 60),
      live: false,
    };
  };

  const [time, setTime] = useState(calculateTimeLeft());

  useEffect(() => {
    const timer = setInterval(() => setTime(calculateTimeLeft()), 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  const pad = (num) => String(num).padStart(2, "0");

  // Pulse when under 10 seconds left
  const isPulse = !time.live && time.days === 0 && time.hours === 0 && time.minutes === 0 && time.seconds < 10;

  return (
    <motion.div
      className={`p-6 rounded-2xl border shadow-lg bg-white text-center transition ${
        isPulse ? "animate-pulse border-[#62ff1f]" : "border-gray-200"
      }`}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
    >
      {time.live ? (
        <>
          <h2 className="text-2xl font-bold text-black mb-2">DROP LIVE 🔥</h2>
          <p className="text-gray-500 text-sm">Shop the latest drop now.</p>
        </>
      ) : (
        <>
          <h3 className="text-sm uppercase tracking-wider text-gray-600">Next Drop In</h3>
          <div className="flex justify-center gap-3 mt-4">
            {["Days", "Hrs", "Min", "Sec"].map((label, index) => {
              const values = [time.days, time.hours, time.minutes, time.seconds];
              return (
                <div key={label} className="flex flex-col items-center">
                  <span className="text-2xl font-bold">{pad(values[index])}</span>
                  <span className="text-xs text-gray-500">{label}</span>
                </div>
              );
            })}
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            className="mt-5 px-4 py-2 rounded-lg bg-[#62ff1f] text-black font-medium hover:bg-black hover:text-[#62ff1f] transition"
          >
            Join The Drop
          </motion.button>
        </>
      )}
    </motion.div>
  );
}
