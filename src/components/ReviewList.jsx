import React from "react";
import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";

export default function ReviewList({ reviews }) {
  if (!reviews || reviews.length === 0) {
    return (
      <p className="text-gray-500 text-center text-sm md:text-base">
        No reviews yet. Be the first to share your thoughts!
      </p>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto mt-8">
      <h2 className="text-2xl font-semibold text-[#62FF1F] font-[Poppins] text-center mb-6">
        Customer Reviews
      </h2>

      <Swiper
        modules={[Pagination, Autoplay]}
        pagination={{ clickable: true }}
        autoplay={{ delay: 4000, disableOnInteraction: false }}
        spaceBetween={20}
        slidesPerView={1}
        breakpoints={{
          640: { slidesPerView: 1 },
          768: { slidesPerView: 2 },
          1024: { slidesPerView: 3 },
        }}
        className="pb-10"
      >
        {reviews.map((review, index) => {
          const reviewerName = review.user?.name || "Customer";

          const reviewDate = review.created_at
            ? new Date(review.created_at).toLocaleDateString()
            : "";

          return (
            <SwiperSlide key={review.id || index}>
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                whileHover={{ scale: 1.02, rotateX: 1, rotateY: 1 }}
                className="bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 p-5 h-full flex flex-col justify-between text-center"
              >
                {/* Rating */}
                <div className="flex justify-center mb-3">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={18}
                      className={`${
                        star <= review.rating
                          ? "text-[#62FF1F] fill-[#62FF1F]"
                          : "text-gray-300"
                      }`}
                    />
                  ))}
                </div>

                {/* Comment */}
                <p className="text-gray-700 italic text-sm sm:text-base leading-relaxed mb-4">
                  “{review.comment}”
                </p>

                {/* Name + Date */}
                <div>
                  <p className="font-semibold text-gray-900">{reviewerName}</p>
                  <p className="text-xs text-gray-400 mt-1">{reviewDate}</p>
                </div>
              </motion.div>
            </SwiperSlide>
          );
        })}
      </Swiper>
    </div>
  );
}