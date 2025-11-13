import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Star } from "lucide-react";
import toast from "react-hot-toast";

export default function ReviewForm({ productName, onSubmit }) {
  const [name, setName] = useState("");
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");

  // ✅ Load saved name from localStorage (if available)
  useEffect(() => {
    const savedName = localStorage.getItem("reviewerName");
    if (savedName) setName(savedName);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!rating || !comment.trim()) {
      toast.error("Please provide a rating and a comment 💬");
      return;
    }

    // ✅ Save the name to localStorage if not already saved
    if (name && !localStorage.getItem("reviewerName")) {
      localStorage.setItem("reviewerName", name);
    }

    const newReview = {
      name: name || "Anonymous",
      rating,
      comment,
      date: new Date().toLocaleDateString(),
    };

    onSubmit(newReview);

    setRating(0);
    setComment("");

    toast.success("Thank you for your feedback 💚");
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      className="w-full max-w-lg bg-white p-6 rounded-2xl shadow-md border border-gray-200 mx-auto"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <motion.h2
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-2xl font-semibold text-center mb-6 text-[#62FF1F]"
      >
        Share Your Review
      </motion.h2>

      {/* ✅ Ask for name only once */}
      {!localStorage.getItem("reviewerName") && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-4"
        >
          <label className="block text-sm font-semibold mb-1 text-gray-700">
            Your Name
          </label>
          <input
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-2 border rounded-md outline-none focus:border-[#62FF1F] transition-all duration-200"
            required
          />
        </motion.div>
      )}

      {/* ⭐ Rating */}
      <motion.div
        className="flex justify-center mb-5"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <motion.div
            key={star}
            whileHover={{ scale: 1.2, rotate: 5 }}
            whileTap={{ scale: 0.9 }}
          >
            <Star
              size={30}
              onClick={() => setRating(star)}
              onMouseEnter={() => setHover(star)}
              onMouseLeave={() => setHover(0)}
              className={`cursor-pointer transition-all duration-300 ${
                (hover || rating) >= star
                  ? "fill-[#62FF1F] text-[#62FF1F]"
                  : "text-gray-300"
              }`}
            />
          </motion.div>
        ))}
      </motion.div>

      {/* 💬 Comment */}
      <motion.textarea
        placeholder={`Write your thoughts about ${productName}`}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        className="w-full border rounded-md p-3 outline-none focus:border-[#62FF1F] mb-5 transition-all duration-300 resize-none"
        rows="4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        required
      />

      {/* ✅ Submit Button */}
      <motion.button
        whileHover={{
          scale: 1.05,
          boxShadow: "0 0 20px rgba(98,255,31,0.4)",
        }}
        whileTap={{ scale: 0.9 }}
        type="submit"
        className="w-full bg-[#62FF1F] text-black font-semibold py-3 rounded-full 
                   hover:bg-black hover:text-[#62FF1F] transition-all duration-300"
      >
        Submit Review
      </motion.button>
    </motion.form>
  );
}
