import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { FaFacebookF, FaGoogle } from "react-icons/fa";
import axios from "axios";

export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [particles, setParticles] = useState([]);

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");

    if (!name || !email || !password || !passwordConfirmation) {
      setError("Please fill all fields");
      return;
    }

    if (password !== passwordConfirmation) {
      setError("Passwords do not match");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post("http://127.0.0.1:8000/api/register", {
        name,
        email,
        password,
        password_confirmation: passwordConfirmation,
      });

      const { user, token } = response.data;

      localStorage.setItem("renoraUser", JSON.stringify(user));
      localStorage.setItem("renoraToken", token);

      window.location.href = "/profile";
    } catch (err) {
      console.error("Signup error:", err);

      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (err.response?.data?.errors) {
        const firstError = Object.values(err.response.data.errors)[0][0];
        setError(firstError);
      } else {
        setError("Signup failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handleMove = (e) => {
      const x = e.clientX || (e.touches && e.touches[0].clientX);
      const y = e.clientY || (e.touches && e.touches[0].clientY);
      setParticles((prev) => [...prev, { id: Date.now() + Math.random(), x, y, life: 0 }]);
    };

    window.addEventListener("mousemove", handleMove);
    window.addEventListener("touchmove", handleMove);

    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("touchmove", handleMove);
    };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setParticles((prev) =>
        prev.map((p) => ({ ...p, life: p.life + 1 })).filter((p) => p.life < 20)
      );
    }, 50);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col md:flex-row w-full h-screen bg-gray-50 overflow-hidden relative">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          initial={{ opacity: 1, scale: 0.5 }}
          animate={{ opacity: 0, scale: 1.5 }}
          transition={{ duration: 0.6 }}
          className="absolute w-2 h-2 bg-[#62ff1f] rounded-full pointer-events-none"
          style={{ top: p.y, left: p.x }}
        />
      ))}

      <div className="w-full md:w-1/2 flex items-center justify-center p-4 md:p-12">
        <motion.img
          src="/tshirt-black.svg"
          alt="T-Shirt"
          className="w-48 md:w-80 lg:w-96 drop-shadow-[0_0_30px_rgba(98,255,31,0.6)]"
          animate={{
            rotate: [0, 5, -5, 0],
            y: [0, -10, 10, 0],
            scale: [1, 1.02, 0.98, 1],
          }}
          transition={{ repeat: Infinity, duration: 6 }}
        />
      </div>

      <div className="w-full md:w-1/2 flex items-center justify-center p-4 md:p-12">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md bg-white/30 backdrop-blur-3xl border border-white/20 rounded-3xl shadow-2xl p-6 sm:p-10 flex flex-col justify-center"
        >
          <h1 className="text-center text-2xl sm:text-3xl font-bold mb-4 sm:mb-6 tracking-widest text-gray-900">
            SIGN UP <span className="text-gray-500">TO RENORA</span>
          </h1>

          {error && (
            <div className="mb-4 rounded-xl bg-red-100 text-red-700 px-4 py-3 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSignup} className="space-y-4 sm:space-y-5">
            <div>
              <label className="block text-sm sm:text-base text-gray-700 mb-1 sm:mb-2">
                Full Name
              </label>
              <input
                type="text"
                placeholder="John Doe"
                className="w-full p-3 sm:p-4 rounded-xl bg-white/20 border border-white/30 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#62ff1f] transition-all duration-300 text-sm sm:text-base shadow-sm hover:shadow-md"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm sm:text-base text-gray-700 mb-1 sm:mb-2">
                Email
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                className="w-full p-3 sm:p-4 rounded-xl bg-white/20 border border-white/30 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#62ff1f] transition-all duration-300 text-sm sm:text-base shadow-sm hover:shadow-md"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm sm:text-base text-gray-700 mb-1 sm:mb-2">
                Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                className="w-full p-3 sm:p-4 rounded-xl bg-white/20 border border-white/30 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#62ff1f] transition-all duration-300 text-sm sm:text-base shadow-sm hover:shadow-md"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm sm:text-base text-gray-700 mb-1 sm:mb-2">
                Confirm Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                className="w-full p-3 sm:p-4 rounded-xl bg-white/20 border border-white/30 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#62ff1f] transition-all duration-300 text-sm sm:text-base shadow-sm hover:shadow-md"
                value={passwordConfirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
              />
            </div>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              type="submit"
              disabled={loading}
              className="w-full mt-4 sm:mt-6 py-3 sm:py-4 rounded-full bg-[#62ff1f] text-black font-semibold hover:bg-black hover:text-[#62ff1f] transition-all duration-300 shadow-lg hover:shadow-xl text-sm sm:text-base flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </motion.button>
          </form>

          <div className="flex items-center my-4">
            <hr className="flex-grow border-gray-300/50" />
            <span className="mx-2 text-gray-500 text-sm sm:text-base">OR</span>
            <hr className="flex-grow border-gray-300/50" />
          </div>

          <div className="flex justify-center gap-6">
            <motion.button
              whileHover={{ scale: 1.2 }}
              className="p-3 rounded-full border border-gray-300 hover:bg-white/20 transition-all duration-300"
            >
              <FaFacebookF className="text-blue-600 text-xl" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.2 }}
              className="p-3 rounded-full border border-gray-300 hover:bg-white/20 transition-all duration-300"
            >
              <FaGoogle className="text-red-600 text-xl" />
            </motion.button>
          </div>

          <div className="mt-6 flex justify-center">
            <p className="text-gray-800 text-sm sm:text-base inline-flex items-center">
              Already have an account?
              <span
                onClick={() => navigate("/login")}
                className="ml-1 text-[#62ff1f] font-semibold underline hover:text-green-400 cursor-pointer"
              >
                Login
              </span>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}