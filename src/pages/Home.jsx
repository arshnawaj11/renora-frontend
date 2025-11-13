import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Countdown from "../components/Countdown";



export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="bg-white text-gray-900 min-h-screen">
      {/* =======================
          HERO SECTION
      ======================= */}
      <section className="relative w-full h-[80vh] sm:h-[100vh] flex justify-center items-center text-center overflow-hidden -mt-20">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute w-full h-full object-cover"
        >
          <source src="/videos/hero.mp4" type="video/mp4" />
        </video>

        <div className="absolute inset-0 bg-black/20"></div>

        <div className="relative z-10 flex flex-col justify-center items-center text-center px-4 max-w-3xl">
          <motion.h1
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            className="text-4xl sm:text-5xl md:text-6xl font-extrabold mb-6"
          >
            <span className="text-white">Minimal Streetwear, </span>
            <span className="text-[#62ff1f]">Maximum Identity</span>
          </motion.h1>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate("/shop")}
            className="px-8 py-3 bg-[#62ff1f] text-black font-semibold rounded-full hover:bg-black hover:text-[#62ff1f] transition duration-300"
          >
            Shop Now
          </motion.button>
        </div>
      </section>

      {/* =======================
          SECTION 2 — VIDEO + COUNTDOWN
      ======================= */}
      <section className="relative w-full min-h-screen bg-white flex flex-col md:flex-row items-center justify-center gap-10 md:gap-16 overflow-hidden px-4 sm:px-8 py-10">
        {/* LEFT SIDE - Video */}
        <motion.div
          initial={{ opacity: 0, x: -80 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 1 }}
          className="relative w-full md:w-[60%] h-[45vh] sm:h-[60vh] md:h-[80vh] overflow-hidden rounded-2xl shadow-xl"
        >
          <video
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover rounded-2xl"
          >
            <source src="/videos/concept.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-black/15"></div>
        </motion.div>

        {/* RIGHT SIDE - Floating Text + Countdown */}
        <motion.div
          initial={{ opacity: 0, x: 80 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 1 }}
          className="w-full md:w-[40%] flex flex-col justify-center items-center text-center"
        >
          <motion.div
            animate={{ x: ["-14px", "14px", "-14px"] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="mb-6"
          >
            <h2 className="text-3xl sm:text-4xl font-extrabold leading-tight">
              <span className="text-[#62ff1f] block">Minimal</span>
              <span className="text-black block">Streetwear</span>
              <span className="text-[#62ff1f] block">Maximum</span>
              <span className="text-black block">Identity</span>
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="mt-2"
          >
            <p className="text-sm uppercase tracking-wider text-gray-500 mb-3">
              Next Renora’s Launch
            </p>

            <Countdown targetDate="2025-12-01T00:00:00+05:30" />

            <p className="font-semibold text-black mt-5 text-lg">
              Drop 04 — Dream Hunter
            </p>
            <p className="text-gray-600">Release : Dec 1 2025</p>
          </motion.div>
        </motion.div>
      </section>

      {/* =======================
          SECTION 3 — THE GENESIS ROOM (Gallery, no 3D)
      ======================= */}
      <Section3Gallery />

{/* =======================
   SECTION 4 — MANIFESTO / BRAND VOICE
======================= */}
<motion.section
  initial={{ opacity: 0 }}
  whileInView={{ opacity: 1 }}
  transition={{ duration: 1 }}
  className="relative w-full bg-white text-gray-900 py-24 px-6 sm:px-12 overflow-hidden"
>
  {/* Soft Glow Background */}
  <div className="absolute inset-0 bg-gradient-to-br from-white via-[#f9f9f9] to-[#e9ffe4] opacity-90"></div>
  <div className="absolute inset-0 blur-3xl opacity-50 bg-[radial-gradient(circle_at_center,rgba(98,255,31,0.15)_0%,transparent_70%)]"></div>

  <div className="relative z-10 max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16">

    {/* LEFT SIDE — Text */}
    <motion.div
      initial={{ opacity: 0, x: -50 }}
      whileInView={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.8 }}
      className="w-full lg:w-1/2 text-center lg:text-left"
    >
      <h2 className="text-4xl sm:text-5xl font-extrabold mb-6">
        <span className="text-gray-900">Our </span>
        <span className="text-[#62ff1f]">Manifesto</span>
      </h2>
      <p className="text-gray-600 text-lg leading-relaxed mb-8">
        Renora is more than streetwear — it’s a movement.  
        Every thread we design carries the essence of minimal power,  
        crafted for dreamers who chase the extraordinary.
      </p>

      {/* Keyword tags */}
      <div className="flex flex-wrap gap-4 justify-center lg:justify-start">
        {["Powerful", "Inspirational", "Authentic", "Fearless"].map((tag, i) => (
          <motion.span
            key={i}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 * i, duration: 0.5 }}
            className="px-5 py-2 rounded-full border border-gray-200 text-gray-800 font-semibold backdrop-blur-md bg-white/60 shadow-sm hover:scale-105 transition-transform duration-300"
          >
            {tag}
          </motion.span>
        ))}
      </div>

      {/* About Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => navigate("/about")}
        className="mt-8 px-8 py-3 bg-[#62ff1f] text-black font-semibold rounded-full hover:bg-black hover:text-[#62ff1f] transition duration-300"
      >
        Learn More
      </motion.button>
    </motion.div>

    {/* RIGHT SIDE — Transparent Image with Floating */}
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      whileInView={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.8 }}
      className="w-full lg:w-1/2 flex justify-center items-center relative"
    >
      {/* Background Glow */}
      <div className="absolute w-72 h-72 bg-[#62ff1f]/20 rounded-full blur-3xl animate-pulse"></div>

      {/* Floating Transparent T-shirt */}
      <motion.img
        src="/img/tshirt41.png" // Single transparent image
        alt="Renora Design"
        className="w-56 sm:w-64 md:w-72 lg:w-80 object-contain z-10 relative"
        animate={{ y: [0, -15, 0, 15, 0] }} // Floating up and down
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        whileHover={{ scale: 1.08, rotate: 2 }}
      />
    </motion.div>
  </div>
</motion.section>

{/* =======================
    SECTION 5 – BEST SELLERS
======================= */}
<motion.section
  initial={{ opacity: 0 }}
  whileInView={{ opacity: 1 }}
  transition={{ duration: 1 }}
  className="relative py-24 px-4 sm:px-12 overflow-hidden"
>
  {/* BACKGROUND VIDEO */}
  <video
    autoPlay
    loop
    muted
    playsInline
    className="absolute top-0 left-0 w-full h-full object-cover z-0"
  >
    <source src="/videos/best-sellers-bg.mp4" type="video/mp4" />
  </video>

  {/* CONTENT */}
  <div className="relative z-20 max-w-7xl mx-auto text-center">
    <motion.h2
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      className="text-3xl sm:text-5xl font-extrabold text-white mb-4"
    >
      RENORA <span className="text-[#62ff1f]">BEST SELLERS</span>
    </motion.h2>

    <p className="text-gray-200 max-w-2xl mx-auto mb-4 text-sm sm:text-base">
      Discover the most loved designs — bold, minimal, and crafted for dreamers.
    </p>

    {/* EXPLORE BUTTON */}
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={() => navigate("/shop")}
      className="mb-4 px-8 sm:px-10 py-3 bg-black text-[#62ff1f] font-bold rounded-full hover:bg-[#62ff1f] hover:text-black transition duration-300 shadow-lg"
    >
      Explore All Products
    </motion.button>

    {/* 3D CAROUSEL */}
    <div className="relative w-full flex justify-center items-center">
      <div
        id="bestSellerCarousel"
        className="relative w-[95%] sm:w-[85%] md:w-[70%] h-[380px] sm:h-[460px] perspective-[1000px]"
      >
        <motion.div
          className="absolute inset-0 flex items-center justify-center gap-6 sm:gap-6 gap-x-4"
          animate={{ rotateY: [0, 360] }}
          transition={{
            duration: window.innerWidth < 640 ? 40 : 28, // slower rotation on mobile
            repeat: Infinity,
            ease: "linear",
          }}
          style={{ transformStyle: "preserve-3d" }}
        >
          {[
            { title: "Dream Hunter I", img: "/img/drop1.png", desc: "Chase dreams with our iconic minimalist tee.", link: "/product/dream-hunter" },
            { title: "Renora Neon", img: "/img/drop2.png", desc: "Neon highlight for your bold street look.", link: "/product/renora-neon" },
            { title: "Minimal Tee", img: "/img/drop3.png", desc: "Soft cotton comfort meets modern minimalism.", link: "/product/minimal-tee" },
            { title: "Classic Drop", img: "/img/drop4.png", desc: "Timeless streetwear design — crafted for all.", link: "/product/classic-drop" },
            { title: "Visionary Street", img: "/img/drop5.png", desc: "Elevate your street style with confidence.", link: "/product/visionary-street" },
          ].map((drop, i) => (
            <div
              key={i}
              onClick={() => navigate(drop.link)}
              className="cursor-pointer absolute w-[150px] sm:w-[200px] md:w-[240px] 
                         h-[250px] sm:h-[300px] md:h-[380px]
                         bg-white/10 backdrop-blur-xl border border-white/20 
                         rounded-3xl shadow-[0_8px_20px_rgba(0,0,0,0.3)]
                         flex flex-col justify-between items-center p-4 sm:p-5 transition-all duration-500
                         hover:shadow-[0_10px_30px_rgba(0,0,0,0.2)] hover:scale-105"
              style={{ transform: `rotateY(${i * 72}deg) translateZ(${window.innerWidth < 640 ? 250 : 300}px)` }}
            >
              {/* PRODUCT IMAGE */}
              <motion.img
                src={drop.img}
                alt={drop.title}
                className="w-full h-[120px] sm:h-64 md:h-64 object-contain relative z-10"
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              />

              {/* PRODUCT INFO */}
              <div className="text-center relative z-10">
                <p className="text-xs sm:text-base font-semibold text-white">{drop.title}</p>
                <p className="text-xs sm:text-sm text-gray-200 mt-1">{drop.desc}</p>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  </div>
</motion.section>


</div>
);
}
/* =======================
   SECTION 3 — THE GENESIS ROOM (Enhanced Premium Version)
======================= */
function Section3Gallery() {
  const navigate = useNavigate();

  const DROPS = [
    {
      id: 1,
      title: "Drop 01 — Neon Origin",
      hero: "/img/tshirt1.jpg",
      sub: ["/img/tshirt1-1.jpg", "/img/tshirt1-2.jpg", "/img/tshirt1-3.jpg"],
    },
    {
      id: 2,
      title: "Drop 02 — Silence",
      hero: "/img/tshirt2.jpg",
      sub: ["/img/tshirt2-1.jpg", "/img/tshirt2-2.jpg"],
    },
    {
      id: 3,
      title: "Drop 03 — Genesis",
      hero: "/img/tshirt3.jpg",
      sub: ["/img/tshirt3-1.jpg", "/img/tshirt3-2.jpg", "/img/tshirt3-3.jpg"],
    },
    {
      id: 4,
      title: "Drop 04 — Dream Hunter",
      hero: "/img/tshirt4.jpg",
      sub: ["/img/tshirt4-1.jpg", "/img/tshirt4-2.jpg"],
    },
  ];

  const [selectedDrop, setSelectedDrop] = useState(DROPS[0]);
  const [selectedImage, setSelectedImage] = useState(DROPS[0].hero);

  function openDrop(drop) {
    setSelectedDrop(drop);
    setSelectedImage(drop.hero);
    const el = document.getElementById("drop-gallery-panel");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  return (
    <motion.section
  initial={{ opacity: 0, y: 30 }}
  whileInView={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.8 }}
  className="w-full bg-white/10 backdrop-blur-xl border border-white/20 text-black py-20 px-4 sm:px-8 shadow-[0_0_25px_rgba(98,255,31,0.2)]"
>
      <div className="max-w-7xl mx-auto">
        {/* Title */}
        <motion.h2
          initial={{ opacity: 0, y: -15 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-5xl font-extrabold text-center text-[#62ff1f] mb-2 tracking-wide"
        >
          The Genesis Room
        </motion.h2>
        <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
          Step inside the future of minimal streetwear — explore our premium drops below.
        </p>

        {/* Drops Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mb-16">
          {DROPS.map((drop) => (
            <motion.button
              key={drop.id}
              onClick={() => openDrop(drop)}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className={`group relative overflow-hidden rounded-2xl transition-all duration-300 
                ${selectedDrop.id === drop.id ? "ring-4 ring-[#62ff1f]/50 shadow-[0_0_25px_#62ff1f30]" : "shadow-lg"}`}
            >
              <div className="relative w-full h-44 overflow-hidden">
                <img
                  src={drop.hero}
                  alt={drop.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-80 transition-opacity duration-500"></div>
              </div>
              <div className="absolute bottom-3 left-3">
                <p className="bg-white/90 text-gray-900 text-sm font-semibold px-3 py-1 rounded-full shadow-md">
                  {drop.title.split("—")[0].trim()}
                </p>
              </div>
            </motion.button>
          ))}
        </div>

        {/* Selected Drop Display */}
        <div
          id="drop-gallery-panel"
          className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start"
        >
          {/* Left: Main + Sub Photos */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="relative rounded-3xl overflow-hidden shadow-[0_0_35px_rgba(0,0,0,0.1)]">
              <img
                src={selectedImage}
                alt={selectedDrop.title}
                className="w-full h-[460px] sm:h-[540px] object-cover transition-transform duration-700 hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-50 pointer-events-none" />
            </div>

            <div className="mt-4 flex gap-3 overflow-x-auto py-2 snap-x snap-mandatory scroll-smooth scrollbar-hide">
              {[selectedDrop.hero, ...selectedDrop.sub].map((s, idx) => (
                <motion.button
                  key={s + idx}
                  whileHover={{ scale: 1.05 }}
                  onClick={() => setSelectedImage(s)}
                  className={`flex-shrink-0 rounded-xl overflow-hidden border-2 transition-all duration-300 ${
                    selectedImage === s
                      ? "border-[#62ff1f] shadow-[0_0_10px_#62ff1f80]"
                      : "border-gray-200"
                  }`}
                >
                  <img
                    src={s}
                    alt="thumb"
                    className="w-28 h-20 object-cover"
                  />
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* Right: Drop Info */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full flex flex-col justify-center"
          >
            <h3 className="text-3xl font-bold mb-3 text-gray-900">
              {selectedDrop.title}
            </h3>
            <p className="text-gray-600 mb-8 leading-relaxed">
              Discover Renora’s signature drop — designed for minimalists who
              crave futuristic luxury. Every stitch blends identity with art.
            </p>

            <div className="flex flex-wrap gap-4 mb-8">
              <motion.button
                whileHover={{
                  scale: 1.05,
                  boxShadow: "0 0 20px #62ff1f70",
                }}
                onClick={() => navigate("/shop")}
                className="px-8 py-3 bg-[#62ff1f] text-black font-bold rounded-full hover:bg-black hover:text-[#62ff1f] transition-all duration-300"
              >
                View in Shop
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                onClick={() => navigate("/shop")}
                className="px-8 py-3 border border-gray-300 rounded-full text-gray-800 font-medium hover:border-[#62ff1f] hover:text-[#62ff1f] transition-all duration-300"
              >
                See All Drops
              </motion.button>
            </div>

            <ul className="space-y-3 text-gray-700">
              {["Limited edition", "Premium cotton blend", "Unisex fit", "Worldwide shipping"].map(
                (f, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="flex items-center gap-3"
                  >
                    <span className="w-3 h-3 rounded-full bg-[#62ff1f] inline-block"></span>
                    {f}
                  </motion.li>
                )
              )}
            </ul>
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
}
