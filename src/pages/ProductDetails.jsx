import React, { useContext, useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useSwipeable } from "react-swipeable";
import { CartContext } from "../context/CartContext";
import ReviewForm from "../components/ReviewForm";
import ReviewList from "../components/ReviewList";
import toast from "react-hot-toast";

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext);

  const [product, setProduct] = useState(null);
  const [allProducts, setAllProducts] = useState([]);
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("Description");
  const [reviews, setReviews] = useState([]);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [storeSettings, setStoreSettings] = useState(null);
  const [sizeGuide, setSizeGuide] = useState(null);

  const [showSizeGuide, setShowSizeGuide] = useState(false);

  const [isImageHovered, setIsImageHovered] = useState(false);
  const [zoomStyle, setZoomStyle] = useState({
    transformOrigin: "50% 50%",
    transform: "scale(1)",
  });

  const [showAddedPopup, setShowAddedPopup] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);

  const tabs = ["Description", "Reviews", "Shipping Info"];

  useEffect(() => {
    fetch(`http://127.0.0.1:8000/api/products/${id}`)
      .then((res) => res.json())
      .then((data) => {
        const rawProduct = data.product || data;

        setSizeGuide(rawProduct.size_guide || null);

        const formattedProduct = {
          productId: rawProduct.id,
          name: rawProduct.name,
          price: Number(rawProduct.sale_price || rawProduct.price),
          originalPrice: Number(rawProduct.price),
          images:
            rawProduct.images && rawProduct.images.length > 0
              ? rawProduct.images.map(
                  (img) => `http://127.0.0.1:8000/storage/${img.image_path}`
                )
              : rawProduct.main_image
              ? [`http://127.0.0.1:8000/storage/${rawProduct.main_image}`]
              : ["/img/tshirt1.jpg"],
          sizes:
            rawProduct.sizes?.map((item) => ({
              id: item.id,
              size: item.size,
              stock: Number(item.stock) || 0,
            })) || [],
          colors: rawProduct.colors?.map((item) => item.color) || [],
          description: rawProduct.description || "No description available.",
          category: rawProduct.category?.name || "",
          categoryId: rawProduct.category?.id || null,
          drop: rawProduct.drop?.name || "",
          dropId: rawProduct.drop?.id || null,
        };

        setProduct(formattedProduct);

        if (formattedProduct.colors.length > 0) {
          setSelectedColor(formattedProduct.colors[0]);
        } else {
          setSelectedColor("");
        }

        const firstAvailableSize = formattedProduct.sizes.find(
          (item) => item.stock > 0
        );

        if (firstAvailableSize) {
          setSelectedSize(firstAvailableSize.size);
        } else {
          setSelectedSize("");
        }

        setSelectedImageIndex(0);
        setQuantity(1);
      })
      .catch((error) => {
        console.error("Error fetching product:", error);
      });
  }, [id]);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/products")
      .then((res) => res.json())
      .then((data) => {
        const formatted = data.map((item) => ({
          id: item.id,
          name: item.name,
          price: Number(item.sale_price || item.price),
          originalPrice: Number(item.price),
          image:
            item.images && item.images.length > 0
              ? `http://127.0.0.1:8000/storage/${item.images[0].image_path}`
              : item.main_image
              ? `http://127.0.0.1:8000/storage/${item.main_image}`
              : "/img/tshirt1.jpg",
          category: item.category?.name || "",
          categoryId: item.category?.id || null,
          dropId: item.drop?.id || null,
        }));

        setAllProducts(formatted);
      })
      .catch((error) => {
        console.error("Error fetching related products:", error);
      });
  }, []);

  useEffect(() => {
    fetch(`http://127.0.0.1:8000/api/reviews/${id}`)
      .then((res) => res.json())
      .then((data) => setReviews(data))
      .catch((err) => console.error("Error fetching reviews:", err));
  }, [id]);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/store-settings")
      .then((res) => res.json())
      .then((data) => setStoreSettings(data || null))
      .catch((err) => console.error("Store settings error:", err));
  }, []);

  useEffect(() => {
    if (!showAddedPopup) return;

    const timer = setTimeout(() => setShowAddedPopup(false), 1800);
    return () => clearTimeout(timer);
  }, [showAddedPopup]);

  const handleNewReview = async (reviewData) => {
    try {
      const token = localStorage.getItem("renoraToken");

      if (!token) {
        toast.error("Please login to submit a review");
        return;
      }

      const res = await fetch("http://127.0.0.1:8000/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          product_id: id,
          rating: reviewData.rating,
          comment: reviewData.comment,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Failed to submit review");
        return;
      }

      setReviews((prev) => [data, ...prev]);
      toast.success("Review submitted");
    } catch (error) {
      console.error("Review submit error:", error);
      toast.error("Could not submit review");
    }
  };

  const handlers = useSwipeable({
    onSwipedLeft: () => {
      const currentIndex = tabs.indexOf(activeTab);
      if (currentIndex < tabs.length - 1) {
        setActiveTab(tabs[currentIndex + 1]);
      }
    },
    onSwipedRight: () => {
      const currentIndex = tabs.indexOf(activeTab);
      if (currentIndex > 0) {
        setActiveTab(tabs[currentIndex - 1]);
      }
    },
    trackMouse: false,
  });

  const selectedSizeData = useMemo(() => {
    if (!product || !selectedSize) return null;
    return product.sizes.find((item) => item.size === selectedSize) || null;
  }, [product, selectedSize]);

  const maxAvailableStock = selectedSizeData?.stock || 0;
  const lowStock = maxAvailableStock > 0 && maxAvailableStock <= 2;
  const outOfStock = !selectedSizeData || selectedSizeData.stock < 1;

  const averageRating = useMemo(() => {
    if (!reviews || reviews.length === 0) return 0;

    const total = reviews.reduce(
      (sum, review) => sum + Number(review.rating || 0),
      0
    );

    return Number((total / reviews.length).toFixed(1));
  }, [reviews]);

  const discountPercentage = useMemo(() => {
    if (!product || product.originalPrice <= product.price) return 0;

    return Math.round(
      ((product.originalPrice - product.price) / product.originalPrice) * 100
    );
  }, [product]);

  const relatedProducts = useMemo(() => {
    if (!product || allProducts.length === 0) return [];

    const sameCategory = allProducts.filter(
      (p) =>
        String(p.id) !== String(product.productId) &&
        product.categoryId &&
        p.categoryId === product.categoryId
    );

    const sameDrop = allProducts.filter(
      (p) =>
        String(p.id) !== String(product.productId) &&
        product.dropId &&
        p.dropId === product.dropId &&
        !sameCategory.some((item) => item.id === p.id)
    );

    const others = allProducts.filter(
      (p) =>
        String(p.id) !== String(product.productId) &&
        !sameCategory.some((item) => item.id === p.id) &&
        !sameDrop.some((item) => item.id === p.id)
    );

    return [...sameCategory, ...sameDrop, ...others].slice(0, 4);
  }, [product, allProducts]);

  const handleQuantityChange = (value) => {
    const parsed = Number(value);

    if (Number.isNaN(parsed) || parsed < 1) {
      setQuantity(1);
      return;
    }

    if (maxAvailableStock > 0 && parsed > maxAvailableStock) {
      setQuantity(maxAvailableStock);
      return;
    }

    setQuantity(parsed);
  };

  const handleImageMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setZoomStyle({
      transformOrigin: `${x}% ${y}%`,
      transform: "scale(1.75)",
    });
  };

  const handleImageMouseLeave = () => {
    setIsImageHovered(false);
    setZoomStyle({
      transformOrigin: "50% 50%",
      transform: "scale(1)",
    });
  };

  const handleAddToCart = async () => {
    if (!product) return false;

    if (product.colors.length > 0 && !selectedColor) {
      toast.error("Please select a color");
      return false;
    }

    if (!selectedSize) {
      toast.error("Please select a size");
      return false;
    }

    if (!selectedSizeData || selectedSizeData.stock < 1) {
      toast.error("This size is out of stock");
      return false;
    }

    if (quantity < 1) {
      toast.error("Quantity must be at least 1");
      return false;
    }

    if (quantity > selectedSizeData.stock) {
      toast.error(`Only ${selectedSizeData.stock} left in stock`);
      return false;
    }

    try {
      setAddingToCart(true);

      const success = await addToCart(
        product.productId,
        selectedSize,
        selectedColor,
        quantity
      );

      if (success) {
        setShowAddedPopup(true);
        toast.success("Added to cart");
        return true;
      }

      return false;
    } catch (error) {
      console.error("Add to cart failed:", error);
      toast.error("Could not add to cart");
      return false;
    } finally {
      setAddingToCart(false);
    }
  };

  const handleBuyNow = async () => {
    const added = await handleAddToCart();

    if (added) {
      setTimeout(() => {
        navigate("/checkout");
      }, 350);
    }
  };

  const goToProduct = (productId) => {
    navigate(`/product/${productId}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!product) {
    return (
      <div className="min-h-screen bg-[#f6f6f6] pt-24 px-4">
        <div className="max-w-6xl mx-auto rounded-[30px] bg-white border border-gray-200 p-10 text-center text-gray-500 shadow-sm">
          Loading product...
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="bg-[#f6f6f6] min-h-screen pt-24 pb-28 sm:pb-14">
        <div className="max-w-[1250px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-8 lg:gap-12 items-start">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
            >
              <div className="relative overflow-hidden rounded-[32px] border border-gray-200 bg-white shadow-sm">
                {product.originalPrice > product.price && (
                  <div className="absolute top-5 left-5 z-20 rounded-full bg-black px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white">
                    {discountPercentage}% OFF
                  </div>
                )}

                <div
                  className="relative aspect-[1/1] overflow-hidden bg-[radial-gradient(circle_at_top,rgba(98,255,31,0.08),transparent_35%),#f7f7f7]"
                  onMouseMove={handleImageMouseMove}
                  onMouseEnter={() => setIsImageHovered(true)}
                  onMouseLeave={handleImageMouseLeave}
                >
                  <img
                    src={product.images[selectedImageIndex]}
                    alt={product.name}
                    className="h-full w-full object-contain p-6 sm:p-8 transition-transform duration-200"
                    style={isImageHovered ? zoomStyle : undefined}
                  />
                </div>
              </div>

              {product.images.length > 1 && (
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-3 mt-4">
                  {product.images.map((img, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImageIndex(index)}
                      className={`rounded-2xl overflow-hidden border-2 transition bg-white ${
                        selectedImageIndex === index
                          ? "border-[#62ff1f] shadow-sm"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <img
                        src={img}
                        alt={`${product.name} ${index + 1}`}
                        className="w-full h-20 object-contain p-2 bg-[#fafafa]"
                      />
                    </button>
                  ))}
                </div>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.05 }}
            >
              <div className="rounded-[32px] border border-gray-200 bg-white shadow-sm p-5 sm:p-7 lg:p-8">
                <p className="text-xs tracking-[0.35em] text-gray-400 uppercase mb-3">
                  Renora Collection
                </p>

                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.05] text-black">
                  {product.name}
                </h1>

                <div className="mt-4 flex items-center gap-3 flex-wrap">
                  <div className="flex text-[#f5b301] text-sm sm:text-base tracking-[0.12em]">
                    {reviews.length > 0
                      ? "★".repeat(Math.round(averageRating)) +
                        "☆".repeat(5 - Math.round(averageRating))
                      : "☆☆☆☆☆"}
                  </div>
                  <span className="text-sm text-gray-500">
                    {reviews.length > 0
                      ? `${averageRating} / 5 (${reviews.length} reviews)`
                      : "No reviews yet"}
                  </span>
                </div>

                <div className="mt-5 flex items-end gap-3 flex-wrap">
                  <span className="text-3xl sm:text-4xl font-bold text-black">
                    LKR {product.price.toLocaleString("en-LK")}
                  </span>

                  {product.originalPrice > product.price && (
                    <span className="text-gray-400 line-through text-base sm:text-lg mb-1">
                      LKR {product.originalPrice.toLocaleString("en-LK")}
                    </span>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap gap-3 text-xs font-semibold">
                  <span className="px-3 py-1.5 rounded-full bg-black text-[#62ff1f]">
                    {storeSettings?.product_badge_1 || "Premium Quality"}
                  </span>
                  <span className="px-3 py-1.5 rounded-full bg-gray-100 text-gray-700">
                    {storeSettings?.product_badge_2 || "Fast Delivery"}
                  </span>
                  <span className="px-3 py-1.5 rounded-full bg-gray-100 text-gray-700">
                    {storeSettings?.product_badge_3 || "Easy Returns"}
                  </span>
                </div>

                <div className="mt-6 h-px w-16 bg-[#62ff1f]" />

                <p className="mt-6 text-sm sm:text-[15px] leading-relaxed text-gray-500 max-w-xl">
                  {product.description}
                </p>

                {product.colors.length > 0 && (
                  <div className="mt-8">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm font-semibold text-gray-700">
                        Select Color
                      </p>
                      {selectedColor && (
                        <span className="text-sm text-gray-500">
                          {selectedColor}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-3">
                      {product.colors.map((color) => (
                        <motion.button
                          key={color}
                          whileTap={{ scale: 0.96 }}
                          whileHover={{ y: -2 }}
                          onClick={() => setSelectedColor(color)}
                          className={`px-5 py-2.5 rounded-full border text-sm font-medium transition duration-200 ${
                            selectedColor === color
                              ? "border-black bg-black text-white shadow-sm"
                              : "border-gray-300 bg-white text-gray-700 hover:border-[#62ff1f] hover:text-[#62ff1f]"
                          }`}
                        >
                          {color}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-8">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-semibold text-gray-700">
                      Select Size
                    </p>

                    {selectedSizeData && selectedSizeData.stock > 0 && (
                      <span className="text-sm text-gray-500">
                        {selectedSizeData.stock} in stock
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-3">
                    {product.sizes.map((sizeItem) => {
                      const isSelected = selectedSize === sizeItem.size;
                      const isOut = sizeItem.stock < 1;

                      return (
                        <motion.button
                          key={sizeItem.id || sizeItem.size}
                          whileTap={!isOut ? { scale: 0.95 } : {}}
                          whileHover={!isOut ? { y: -2 } : {}}
                          onClick={() =>
                            !isOut && setSelectedSize(sizeItem.size)
                          }
                          disabled={isOut}
                          className={`px-5 py-2.5 rounded-full border text-sm font-medium transition duration-200 ${
                            isOut
                              ? "border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed line-through"
                              : isSelected
                              ? "border-black bg-black text-white shadow-sm"
                              : "border-gray-300 bg-white text-gray-700 hover:border-[#62ff1f] hover:text-[#62ff1f]"
                          }`}
                        >
                          {sizeItem.size}
                        </motion.button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowSizeGuide(true)}
                    className="text-xs text-gray-400 mt-3 cursor-pointer hover:text-[#62ff1f] transition"
                  >
                    View Size Guide
                  </button>
                </div>

                <div className="mt-5 min-h-[40px]">
                  {selectedSizeData && selectedSizeData.stock > 0 && lowStock && (
                    <div className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-4 py-2 text-sm font-medium text-orange-700">
                      Only {selectedSizeData.stock} left ⚡
                    </div>
                  )}

                  {selectedSizeData && selectedSizeData.stock < 1 && (
                    <div className="inline-flex items-center gap-2 rounded-full bg-red-50 px-4 py-2 text-sm font-medium text-red-700">
                      Out of stock
                    </div>
                  )}
                </div>

                <div className="mt-6">
                  <p className="text-sm font-semibold text-gray-700 mb-3">
                    Quantity
                  </p>

                  <div className="flex items-center gap-4 flex-wrap">
                    <div className="flex items-center overflow-hidden rounded-full border border-gray-300 bg-white">
                      <button
                        type="button"
                        onClick={() => handleQuantityChange(quantity - 1)}
                        className="px-4 py-2 text-lg transition hover:bg-gray-100"
                      >
                        -
                      </button>

                      <input
                        type="number"
                        min="1"
                        max={maxAvailableStock || 1}
                        value={quantity}
                        onChange={(e) => handleQuantityChange(e.target.value)}
                        className="w-16 bg-transparent text-center outline-none"
                      />

                      <button
                        type="button"
                        onClick={() => handleQuantityChange(quantity + 1)}
                        className="px-4 py-2 text-lg transition hover:bg-gray-100"
                      >
                        +
                      </button>
                    </div>

                    {selectedSizeData && selectedSizeData.stock > 0 && (
                      <span className="text-sm text-gray-500">
                        Max: {selectedSizeData.stock}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-8 hidden sm:flex flex-col sm:flex-row gap-3">
                  <motion.button
                    whileHover={{ scale: outOfStock ? 1 : 1.02 }}
                    whileTap={{ scale: outOfStock ? 1 : 0.98 }}
                    onClick={handleAddToCart}
                    disabled={outOfStock || addingToCart}
                    className={`w-full sm:w-auto px-10 py-3.5 rounded-full font-semibold tracking-[0.08em] transition-all duration-300 ${
                      outOfStock
                        ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                        : "bg-black text-white hover:bg-[#62ff1f] hover:text-black"
                    }`}
                  >
                    {addingToCart
                      ? "ADDING..."
                      : outOfStock
                      ? "OUT OF STOCK"
                      : "ADD TO CART"}
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: outOfStock ? 1 : 1.02 }}
                    whileTap={{ scale: outOfStock ? 1 : 0.98 }}
                    onClick={handleBuyNow}
                    disabled={outOfStock || addingToCart}
                    className={`w-full sm:w-auto px-10 py-3.5 rounded-full font-semibold tracking-[0.08em] border transition-all duration-300 ${
                      outOfStock
                        ? "border-gray-300 text-gray-400 cursor-not-allowed"
                        : "border-black text-black hover:bg-black hover:text-white"
                    }`}
                  >
                    BUY NOW
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </div>

          <motion.div
            {...handlers}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="mt-16 w-full"
          >
            <div className="mx-auto max-w-5xl rounded-[30px] border border-gray-200 bg-white shadow-sm px-4 sm:px-6 py-8">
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

              <motion.div
                key={activeTab}
                initial={{ x: 40, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -40, opacity: 0 }}
                transition={{ type: "spring", stiffness: 120, damping: 18 }}
                className="text-gray-600 text-sm md:text-base text-center leading-relaxed px-2 sm:px-6"
              >
                {activeTab === "Description" && <p>{product.description}</p>}

                {activeTab === "Reviews" && (
                  <div className="flex flex-col items-center gap-8 w-full bg-[#fafafa] rounded-2xl p-4 sm:p-8 border border-gray-100">
                    <ReviewForm
                      productName={product.name}
                      onSubmit={handleNewReview}
                    />
                    <ReviewList reviews={reviews} />
                  </div>
                )}

                {activeTab === "Shipping Info" && (
                  <div className="space-y-4">
                    <p>
                      {storeSettings?.shipping_info_text ||
                        "Orders are processed within 1-2 business days. Delivery time may vary by location."}
                    </p>

                    <p>
                      {storeSettings?.return_info_text ||
                        "Return or exchange is accepted within 7 days if the product is unused and in original condition."}
                    </p>
                  </div>
                )}
              </motion.div>
            </div>
          </motion.div>

          {relatedProducts.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              viewport={{ once: true }}
              className="mt-20"
            >
              <h2 className="text-2xl sm:text-3xl font-bold mb-8 text-center uppercase text-black">
                Related Products
              </h2>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
                {relatedProducts.map((p) => (
                  <motion.button
                    key={p.id}
                    whileHover={{ y: -4 }}
                    onClick={() => goToProduct(p.id)}
                    className="text-left overflow-hidden rounded-[22px] border border-gray-200 bg-white shadow-sm transition hover:shadow-lg"
                  >
                    <div className="bg-[#f7f7f7] aspect-[1/1]">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-full h-full object-contain p-4"
                      />
                    </div>
                    <div className="p-3 sm:p-4">
                      {p.category && (
                        <p className="text-[10px] uppercase tracking-[0.2em] text-gray-400 mb-2">
                          {p.category}
                        </p>
                      )}
                      <h3 className="font-semibold text-sm sm:text-base text-black line-clamp-1">
                        {p.name}
                      </h3>
                      <p className="text-sm font-semibold text-gray-700 mt-2">
                        LKR {p.price.toLocaleString("en-LK")}
                      </p>
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {showSizeGuide && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowSizeGuide(false)}
            className="fixed inset-0 z-[220] flex items-center justify-center bg-black/70 backdrop-blur-sm px-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 35, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 25, scale: 0.94 }}
              transition={{ duration: 0.28 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg overflow-hidden rounded-[30px] border border-white/10 bg-[#070707] text-white shadow-[0_30px_90px_rgba(0,0,0,0.55)]"
            >
              <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#62ff1f] via-[#62ff1f]/70 to-transparent" />
              <div className="absolute -right-20 -top-20 h-48 w-48 rounded-full bg-[#62ff1f]/15 blur-3xl" />

              <div className="relative z-10 p-5 sm:p-7">
                <div className="mb-5 flex items-start justify-between gap-4">
                  <div>
                    <p className="mb-2 text-[10px] uppercase tracking-[0.28em] text-[#62ff1f]">
                      Renora Fit Guide
                    </p>
                    <h2 className="text-2xl font-extrabold">
                      {sizeGuide?.name || "Size Guide"}
                    </h2>
                    <p className="mt-2 text-sm text-white/55">
                      Find your best fit before adding to cart.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowSizeGuide(false)}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-[#62ff1f] hover:text-black transition"
                  >
                    ×
                  </button>
                </div>

                <div className="overflow-hidden rounded-2xl border border-white/10">
                  <div className="grid grid-cols-3 bg-white/10 px-3 py-3 text-center text-xs font-bold uppercase tracking-[0.18em] text-white/70">
                    <span>Size</span>
                    <span>Chest</span>
                    <span>Length</span>
                  </div>

                  {sizeGuide?.rows?.length > 0 ? (
                    sizeGuide.rows.map((row) => (
                      <div
                        key={row.id}
                        className="grid grid-cols-3 border-t border-white/10 px-3 py-3 text-center text-sm text-white/85"
                      >
                        <span className="font-bold text-[#62ff1f]">
                          {row.size}
                        </span>
                        <span>{row.chest}"</span>
                        <span>{row.length}"</span>
                      </div>
                    ))
                  ) : (
                    <div className="border-t border-white/10 px-3 py-5 text-center text-sm text-white/60">
                      No size guide added yet.
                    </div>
                  )}
                </div>

                <div className="mt-5 grid gap-3 text-sm text-white/70">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                    <p className="font-semibold text-white">Fit tips</p>
                    <p className="mt-2 leading-relaxed">
                      {sizeGuide?.fit_tips ||
                        "Choose your normal size or size up for oversized fit."}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#62ff1f]/10 p-4 text-[#baff9d]">
                    {sizeGuide?.highlight_text ||
                      "Prefer oversized? Go 1 size up."}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showAddedPopup && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            className="fixed top-24 right-4 z-[100] rounded-2xl bg-black px-5 py-4 text-white shadow-2xl"
          >
            <p className="text-sm font-semibold">Added to cart</p>
            <p className="text-xs text-white/70 mt-1">{product.name}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-[90] border-t border-gray-200 bg-white/95 backdrop-blur-xl px-4 py-3 shadow-[0_-8px_30px_rgba(0,0,0,0.08)]">
        <div className="max-w-[1250px] mx-auto flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-black line-clamp-1">
              {product.name}
            </p>
            <p className="text-sm text-gray-500">
              LKR {product.price.toLocaleString("en-LK")}
            </p>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={outOfStock || addingToCart}
            className={`shrink-0 rounded-full px-5 py-3 text-sm font-semibold transition ${
              outOfStock
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-black text-white"
            }`}
          >
            {addingToCart ? "Adding..." : outOfStock ? "Sold Out" : "Add"}
          </button>
        </div>
      </div>
    </>
  );
}