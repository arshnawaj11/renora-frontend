{/* =======================
    SECTION 3 — 3D CAROUSEL PREMIUM LOOK
======================= */}
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

const Section3 = () => {
  const navigate = useNavigate();

  return (
    <motion.section
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: 1.2 }}
      className="relative w-full min-h-screen bg-white text-black flex flex-col justify-center items-center overflow-hidden py-20 px-6"
    >
      {/* Heading */}
      <motion.h2
        initial={{ y: 30, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        transition={{ duration: 1 }}
        className="text-5xl sm:text-6xl font-extrabold mb-12 text-center text-[#62ff1f]"
      >
        The Genesis Room
      </motion.h2>

      {/* 3D Carousel */}
      <div className="carousel-3d w-[90%] md:w-[700px] h-[400px] relative">
        {[1, 2, 3, 4, 5].map((i) => (
          <motion.div
            key={i}
            className="carousel-item"
            style={{
              backgroundImage: `url(/img/tshirt${i}.jpg)`,
              transform: `rotateY(${(i - 1) * 72}deg) translateZ(380px)`,
            }}
            whileHover={{ scale: 1.08 }}
            transition={{ duration: 0.5 }}
            onClick={() => navigate("/shop")}
          >
            <div className="overlay flex items-center justify-center">
              <p className="text-[#62ff1f] text-lg font-semibold">
                Drop 0{i}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Tagline + Button */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 1.2, delay: 0.5 }}
        className="mt-12 text-center z-10"
      >
        <p className="text-[#62ff1f] text-lg tracking-widest uppercase mb-6">
          Drop 01 — Neon Origin
        </p>

        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate("/shop")}
          className="px-10 py-3 bg-[#62ff1f] text-black font-semibold rounded-full hover:bg-black hover:text-[#62ff1f] transition duration-300"
        >
          View Drop
        </motion.button>
      </motion.div>
    </motion.section>
  );
};

export default Section3;
