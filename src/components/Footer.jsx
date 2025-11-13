import React from "react";
import { motion } from "framer-motion";
import { FaFacebookF, FaInstagram, FaTiktok, FaEnvelope } from "react-icons/fa";

export default function Footer() {
  const navLinks = [
    { name: "About", href: "/about" },
    { name: "Shop", href: "/shop" },
    { name: "Contact", href: "/contact" },
    { name: "FAQ", href: "/faq" },
    { name: "Terms & Policy", href: "/terms" },
  ];

  const socialLinks = [
    { icon: FaFacebookF, href: "#" },
    { icon: FaInstagram, href: "#" },
    { icon: FaTiktok, href: "#" },
    { icon: FaEnvelope, href: "mailto:contact@renora.com" },
  ];

  return (
    <footer className="relative overflow-hidden text-gray-800 pt-16 pb-6 px-6 md:px-16 bg-white">
      {/* 🌈 Animated glow shapes */}
      <motion.div
        className="absolute top-[-20%] left-[-15%] w-60 h-60 rounded-full blur-3xl"
        style={{ background: "radial-gradient(circle, #62FF1F, transparent)" }}
        animate={{ x: [0, 20, 0], y: [0, 10, 0], opacity: [0.15, 0.3, 0.15] }}
        transition={{ duration: 8, repeat: Infinity }}
      />
      <motion.div
        className="absolute bottom-[-15%] right-[-15%] w-80 h-80 rounded-full blur-3xl"
        style={{ background: "radial-gradient(circle, #00FFE5, transparent)" }}
        animate={{ x: [0, -20, 0], y: [0, -10, 0], opacity: [0.1, 0.25, 0.1] }}
        transition={{ duration: 10, repeat: Infinity }}
      />

      {/* 📦 Footer Content */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-4 gap-10 text-center md:text-left">
        {/* 🔹 Brand */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="flex flex-col items-center md:items-start"
        >
          <img
            src="/logo-dark.png"
            alt="Renora Logo"
            className="w-36 mx-auto md:mx-0 hover:scale-105 transition-transform duration-300"
          />
          <p className="mt-3 text-sm font-medium text-gray-700 text-center md:text-left">
            Minimal Streetwear. <br /> Maximum Identity.
          </p>

          {/* Social Icons */}
          <div className="flex justify-center md:justify-start space-x-4 mt-4">
            {socialLinks.map(({ icon: Icon, href }, index) => (
              <motion.a
                key={index}
                href={href}
                whileHover={{
                  scale: 1.15,
                  boxShadow: "0px 0px 12px #62FF1F",
                  color: "#62FF1F",
                }}
                whileTap={{ scale: 0.9 }}
                className="w-10 h-10 flex items-center justify-center rounded-full border border-gray-300 hover:border-[#62FF1F] text-gray-800 shadow-sm transition-all"
              >
                <Icon size={18} />
              </motion.a>
            ))}
          </div>
        </motion.div>

        {/* 🔹 Quick Links */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
        >
          <h3 className="font-semibold text-gray-800 mb-4 text-lg">Quick Links</h3>
          <ul className="flex flex-col space-y-2">
            {navLinks.map((link) => (
              <li key={link.name}>
                <a
                  href={link.href}
                  className="hover:text-[#62FF1F] transition duration-300 font-medium text-sm"
                >
                  {link.name}
                </a>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* 🔹 Newsletter */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
        >
          <h3 className="font-semibold text-gray-800 mb-4 text-lg">Stay Updated</h3>
          <p className="text-gray-600 text-sm mb-3">
            Get the latest drops & exclusive offers.
          </p>
          <form className="flex flex-col sm:flex-row gap-2">
            <input
              type="email"
              placeholder="Your email"
              className="w-full px-4 py-2 rounded-md border border-gray-300 bg-white/20 backdrop-blur-sm focus:outline-none focus:border-[#62FF1F] text-black placeholder-gray-500 transition"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#62FF1F] text-black rounded-md font-semibold hover:bg-black hover:text-[#62FF1F] transition-all shadow-md"
            >
              Subscribe
            </button>
          </form>
        </motion.div>

        {/* 🔹 Story */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="max-w-sm mx-auto md:mx-0"
        >
          <h3 className="font-semibold text-gray-800 mb-4 text-lg">Our Story</h3>
          <p className="text-gray-600 leading-relaxed text-sm">
            Every piece you wear is more than fabric — it’s a statement.
            Renora builds for dreamers who define the future through streetwear.
          </p>
        </motion.div>
      </div>

      {/* 🧱 Divider */}
      <div className="border-t border-gray-200 mt-12"></div>

      {/* 🔹 Copyright */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.8 }}
        className="mt-4 text-center text-xs text-gray-500 tracking-wide"
      >
        © {new Date().getFullYear()} <span className="font-semibold">Renora</span>. All rights reserved.
      </motion.div>
    </footer>
  );
}
