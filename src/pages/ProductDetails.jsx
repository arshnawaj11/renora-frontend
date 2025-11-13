import React, { useContext, useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { useSwipeable } from "react-swipeable";
import { CartContext } from "../context/CartContext";
import ReviewForm from "../components/ReviewForm";
import ReviewList from "../components/ReviewList";

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext);

  const product = {
    productId: id,
    name: `DREAM HUNTER – Drop ${id}`,
    price: 10990,
    images: [
      `/img/tshirt${id}.jpg`,
      `/img/tshirt${id}-2.jpg`,
      `/img/tshirt${id}-3.jpg`,
      `/img/tshirt${id}-4.jpg`,
    ],
    colors: ["Black", "White", "Gray"],
    sizes: ["S", "M", "L", "XL"],
    description:
      "The Dream Hunter drop celebrates individuality. Crafted from 240GSM premium cotton, designed for comfort, made for those who chase purpose — not trends.",
  };

  const relatedProducts = [
    { id: "2", name: "Dream Hunter Edition", price: 8990, image: "/img/tshirt2.jpg" },
    { id: "3", name: "Minimal Street Classic", price: 9200, image: "/img/tshirt3.jpg" },
    { id: "4", name: "Renora Blackout Tee", price: 8800, image: "/img/tshirt4.jpg" },
    { id: "5", name: "Signature White Tee", price: 8500, image: "/img/tshirt5.jpg" },
  ];

  const [selectedColor, setSelectedColor] = useState(product.colors[0]);
  const [selectedSize, setSelectedSize] = useState(product.sizes[1]);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("Description");

  // ✅ Persistent Review State
  const [reviews, setReviews] = useState(() => {
    const saved = localStorage.getItem(`reviews_${id}`);
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem(`reviews_${id}`, JSON.stringify(reviews));
  }, [reviews, id]);

  const handleNewReview = (review) => {
    setReviews((prev) => [review, ...prev]);
  };

  const tabs = ["Description", "Reviews", "Shipping Info"];

  const handlers = useSwipeable({
    onSwipedLeft: () => {
      const currentIndex = tabs.indexOf(activeTab);
      if (currentIndex < tabs.length - 1) setActiveTab(tabs[currentIndex + 1]);
    },
    onSwipedRight: () => {
      const currentIndex = tabs.indexOf(activeTab);
      if (currentIndex > 0) setActiveTab(tabs[currentIndex - 1]);
    },
  });

  const handleAddToCart = () => {
    addToCart({
      productId: product.productId,
      name: product.name,
      price: product.price,
      image: product.images[0],
      selectedColor,
      selectedSize,
      quantity,
    });
    navigate("/cart");
  };

  const goToProduct = (productId) => {
    navigate(`/product/${productId}`);
    window.scrollTo(0, 0);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="bg-white text-gray-900 min-h-screen flex flex-col items-center px-4 sm:px-6 md:px-12 lg:px-20 py-20 font-[Poppins]"
    >
      {/* 🧥 Main Product Section */}
      <div className="flex flex-col md:flex-row w-full max-w-6xl gap-10 md:gap-16">
        {/* LEFT: Gallery */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="w-full md:w-1/2"
        >
          <Swiper
            modules={[Navigation, Pagination]}
            navigation
            pagination={{ clickable: true }}
            spaceBetween={10}
            slidesPerView={1}
            className="rounded-2xl overflow-hidden border border-gray-200 shadow-md"
          >
            {product.images.map((img, i) => (
              <SwiperSlide key={i}>
                <motion.img
                  src={img}
                  alt={product.name}
                  whileHover={{ scale: 1.05 }}
                  transition={{ duration: 0.4 }}
                  className="w-full h-[420px] sm:h-[500px] object-cover cursor-zoom-in"
                />
              </SwiperSlide>
            ))}
          </Swiper>
        </motion.div>

        {/* RIGHT: Info */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="w-full md:w-1/2 flex flex-col justify-center"
        >
          <p className="text-sm tracking-widest text-[#62ff1f] font-semibold uppercase mb-2">
            Renora Official Drop
          </p>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 uppercase leading-tight">
            {product.name}
          </h1>
          <div className="h-[2px] w-16 bg-[#62ff1f] mb-6"></div>

          <p className="text-gray-600 mb-6 leading-relaxed">{product.description}</p>

          <div className="text-2xl md:text-3xl font-semibold text-gray-900 mb-6">
            LKR {product.price.toLocaleString("en-LK")}
          </div>

          {/* Size Selector */}
          <div className="mb-5">
            <p className="font-semibold text-gray-700 mb-2">Select Size</p>
            <div className="flex flex-wrap gap-3">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`px-5 py-2 rounded-full border text-sm font-medium transition duration-200 ${
                    selectedSize === size
                      ? "border-[#62ff1f] bg-[#62ff1f] text-black shadow-md"
                      : "border-gray-300 hover:border-[#62ff1f] hover:text-[#62ff1f]"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Color Selector */}
          <div className="mb-5">
            <p className="font-semibold text-gray-700 mb-2">Select Color</p>
            <div className="flex flex-wrap gap-3">
              {product.colors.map((color) => (
                <button
                  key={color}
                  onClick={() => setSelectedColor(color)}
                  className={`px-5 py-2 rounded-full border text-sm font-medium transition duration-200 ${
                    selectedColor === color
                      ? "border-[#62ff1f] bg-[#62ff1f] text-black shadow-md"
                      : "border-gray-300 hover:border-[#62ff1f] hover:text-[#62ff1f]"
                  }`}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity */}
          <div className="flex items-center gap-3 mb-8">
            <p className="font-semibold text-gray-700">Quantity</p>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="w-16 text-center border border-gray-300 rounded-md focus:border-[#62ff1f] outline-none"
            />
          </div>

          {/* Add to Cart */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleAddToCart}
            className="bg-[#62ff1f] text-black font-semibold px-10 py-4 rounded-full tracking-wider shadow-md hover:bg-black hover:text-[#62ff1f] transition-all duration-300"
          >
            ADD TO CART
          </motion.button>
        </motion.div>
      </div>

      {/* 🧭 Tabs Section */}
      <motion.div
        {...handlers}
        className="mt-16 w-full max-w-5xl border-t border-gray-200 pt-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
      >
        {/* Tab Headers */}
        <div className="flex justify-center gap-6 mb-6 flex-wrap">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`text-sm md:text-base font-semibold pb-2 border-b-2 transition-all duration-300 ${
                activeTab === tab
                  ? "border-[#62ff1f] text-black"
                  : "border-transparent text-gray-400 hover:text-[#62ff1f]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <motion.div
          key={activeTab}
          initial={{ x: 80, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -80, opacity: 0 }}
          transition={{ type: "spring", stiffness: 120, damping: 18 }}
          className="text-gray-600 text-sm md:text-base text-center leading-relaxed px-2 sm:px-6"
        >
          {activeTab === "Description" && (
            <p>
              The <span className="font-semibold text-black">Dream Hunter Drop</span> celebrates individuality with 240GSM premium cotton, crafted for comfort.
            </p>
          )}

          {activeTab === "Reviews" && (
            <div className="flex flex-col items-center gap-8 w-full bg-white/60 backdrop-blur-md rounded-2xl p-4 sm:p-8 shadow-lg border border-gray-100">
              <ReviewForm productName={product.name} onSubmit={handleNewReview} />
              <ReviewList reviews={reviews} />
            </div>
          )}

          {activeTab === "Shipping Info" && (
            <p>
              Orders ship worldwide 🌍 within 3–5 business days. Tracking updates provided once dispatched.
            </p>
          )}
        </motion.div>
      </motion.div>

      {/* Related Products */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
        className="mt-24 w-full max-w-6xl"
      >
        <h2 className="text-3xl font-bold mb-8 text-center uppercase">Related Products</h2>

        <Swiper
          modules={[Navigation, Pagination]}
          navigation
          pagination={{ clickable: true }}
          spaceBetween={20}
          slidesPerView={1}
          breakpoints={{
            640: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
          }}
          className="pb-10"
        >
          {relatedProducts.map((p) => (
            <SwiperSlide key={p.id}>
              <motion.div
                whileHover={{ scale: 1.03 }}
                className="border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer"
                onClick={() => goToProduct(p.id)}
              >
                <img src={p.image} alt={p.name} className="w-full h-64 object-cover" />
                <div className="p-4 text-center">
                  <h3 className="font-semibold text-lg">{p.name}</h3>
                  <p className="text-[#62ff1f] font-medium">
                    LKR {p.price.toLocaleString("en-LK")}
                  </p>
                </div>
              </motion.div>
            </SwiperSlide>
          ))}
        </Swiper>
      </motion.div>
    </motion.div>
  );
}
