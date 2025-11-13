import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { FaFacebookF, FaGoogle } from "react-icons/fa";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const tShirtRef = useRef(null);
  const [particles, setParticles] = useState([]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (email && password) {
      const user = { name: "Renora Member", email };
      localStorage.setItem("renoraUser", JSON.stringify(user));
      navigate("/profile");
    } else {
      alert("Please fill all fields");
    }
  };

  const handleFacebookLogin = () => alert("Facebook login coming soon!");
  const handleGoogleLogin = () => alert("Google login coming soon!");

  // Particle effect on mouse move / touch move
  useEffect(() => {
    const handleMove = (e) => {
      const x = e.clientX || (e.touches && e.touches[0].clientX);
      const y = e.clientY || (e.touches && e.touches[0].clientY);
      setParticles((prev) => [...prev, { id: Date.now(), x, y, life: 0 }]);
    };
    window.addEventListener("mousemove", handleMove);
    window.addEventListener("touchmove", handleMove);
    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("touchmove", handleMove);
    };
  }, []);

  // Animate and remove old particles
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
      {/* Particles */}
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

      {/* Left: Interactive 3D T-shirt */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-4 md:p-12">
        <motion.img
          ref={tShirtRef}
          src="/tshirt-black.svg"
          alt="Black T-Shirt"
          className="w-48 md:w-80 lg:w-96 drop-shadow-[0_0_30px_rgba(98,255,31,0.6)] cursor-pointer"
          animate={{
            rotate: [0, 5, -5, 0],
            y: [0, -10, 10, 0],
            scale: [1, 1.02, 0.98, 1],
          }}
          transition={{ repeat: Infinity, duration: 6 }}
          whileHover={{ scale: 1.05, rotate: 10 }}
          whileTap={{ scale: 0.95, rotate: -5 }}
          drag
          dragConstraints={{ top: -10, bottom: 10, left: -10, right: 10 }}
        />
      </div>

      {/* Right: Login card */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-4 md:p-12">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md bg-white/30 backdrop-blur-3xl border border-white/20 rounded-3xl shadow-2xl p-6 sm:p-10 flex flex-col justify-center"
        >
          <h1 className="text-center text-2xl sm:text-3xl font-bold mb-4 sm:mb-6 tracking-widest text-gray-900">
            LOGIN <span className="text-gray-500">TO RENORA</span>
          </h1>

          <form onSubmit={handleLogin} className="space-y-4 sm:space-y-5">
            <div>
              <label className="block text-sm sm:text-base text-gray-700 mb-1 sm:mb-2">Email</label>
              <input
                type="email"
                placeholder="you@example.com"
                className="w-full p-3 sm:p-4 rounded-xl bg-white/20 border border-white/30 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#62ff1f] transition-all duration-300 text-sm sm:text-base shadow-sm hover:shadow-md"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm sm:text-base text-gray-700 mb-1 sm:mb-2">Password</label>
              <input
                type="password"
                placeholder="••••••••"
                className="w-full p-3 sm:p-4 rounded-xl bg-white/20 border border-white/30 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#62ff1f] transition-all duration-300 text-sm sm:text-base shadow-sm hover:shadow-md"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              type="submit"
              className="w-full mt-4 sm:mt-6 py-3 sm:py-4 rounded-full bg-[#62ff1f] text-black font-semibold hover:bg-black hover:text-[#62ff1f] transition-all duration-300 shadow-lg hover:shadow-xl text-sm sm:text-base flex items-center justify-center gap-2"
            >
              Login
            </motion.button>
          </form>

          {/* OR Divider */}
          <div className="flex items-center my-4">
            <hr className="flex-grow border-gray-300/50" />
            <span className="mx-2 text-gray-500 text-sm sm:text-base">OR</span>
            <hr className="flex-grow border-gray-300/50" />
          </div>

          {/* Social icons */}
          <div className="flex justify-center gap-6">
            <motion.button
              whileHover={{ scale: 1.2 }}
              className="p-3 rounded-full border border-gray-300 hover:bg-white/20 transition-all duration-300"
              onClick={handleFacebookLogin}
            >
              <FaFacebookF className="text-blue-600 text-xl" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.2 }}
              className="p-3 rounded-full border border-gray-300 hover:bg-white/20 transition-all duration-300"
              onClick={handleGoogleLogin}
            >
              <FaGoogle className="text-red-600 text-xl" />
            </motion.button>
          </div>

          {/* Signup link */}
          <div className="mt-6 flex justify-center">
            <p className="text-gray-800 text-sm sm:text-base inline-flex items-center">
              Don’t have an account?{" "}
              <span
                onClick={() => navigate("/signup")}
                className="ml-1 text-[#62ff1f] font-semibold underline hover:text-green-400 cursor-pointer"
              >
                Sign up
              </span>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
