import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { useWishlist } from "../context/WishlistContext";

export default function ProductCard({ product }) {
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const [hovered, setHovered] = useState(false);

  const hasSale =
    product.oldPrice && Number(product.oldPrice) > Number(product.price);

  const discountPercent = hasSale
    ? Math.round(
        ((Number(product.oldPrice) - Number(product.price)) /
          Number(product.oldPrice)) *
          100
      )
    : 0;

  const lowStock = Number(product.stock) > 0 && Number(product.stock) <= 3;
  const outOfStock = Number(product.stock) === 0;

  const imageList = useMemo(() => {
    const imgs = [];

    if (product.images && product.images.length > 0) {
      product.images.forEach((img) => {
        if (img?.image_path) {
          imgs.push(`http://127.0.0.1:8000/storage/${img.image_path}`);
        }
      });
    }

    if (imgs.length === 0 && product.main_image) {
      imgs.push(`http://127.0.0.1:8000/storage/${product.main_image}`);
    }

    if (imgs.length === 0) {
      imgs.push("/img/tshirt1.jpg");
    }

    return imgs;
  }, [product]);

  const primaryImage = imageList[0];
  const secondaryImage = imageList[1] || imageList[0];

  const availableSizes = useMemo(() => {
    return (product.sizes || [])
      .filter((sizeItem) => Number(sizeItem.stock) > 0)
      .map((sizeItem) => sizeItem.size);
  }, [product]);

  const toggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  return (
    <div
      className="group relative overflow-hidden rounded-[20px] border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* TOP BADGES */}
      <div className="absolute left-3 top-3 z-20 flex items-center gap-2">
        {hasSale && (
          <>
            <span className="rounded-full bg-[#62ff1f] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-black shadow-sm">
              Sale
            </span>
            <span className="rounded-full bg-black px-2 py-1 text-[10px] font-semibold text-white shadow-sm">
              -{discountPercent}%
            </span>
          </>
        )}
      </div>

      {/* WISHLIST */}
      <button
        onClick={toggleWishlist}
        className={`absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 ${
          isInWishlist(product.id)
            ? "border-[#62ff1f] bg-[#62ff1f] text-black shadow-[0_0_12px_#62ff1f]"
            : "border-white/70 bg-white/90 text-gray-700 hover:border-[#62ff1f] hover:text-[#62ff1f]"
        }`}
      >
        <Heart
          className={`h-4 w-4 transition-transform duration-300 ${
            isInWishlist(product.id)
              ? "fill-current scale-110"
              : "group-hover:scale-110"
          }`}
        />
      </button>

      {/* IMAGE */}
      <Link to={`/product/${product.id}`} className="block">
        <div className="relative bg-[#f7f7f7]">
          <div className="relative aspect-[1/1] w-full overflow-hidden p-3 sm:p-4">
            <img
              src={primaryImage}
              alt={product.name}
              className={`absolute inset-0 h-full w-full object-contain p-3 sm:p-4 transition-all duration-700 ${
                hovered ? "scale-110 opacity-0" : "scale-100 opacity-100"
              }`}
            />

            <img
              src={secondaryImage}
              alt={`${product.name} alt`}
              className={`absolute inset-0 h-full w-full object-contain p-3 sm:p-4 transition-all duration-700 ${
                hovered ? "scale-110 opacity-100" : "scale-100 opacity-0"
              }`}
            />

            <div className="absolute inset-0 bg-black/0 transition-all duration-300 group-hover:bg-black/[0.02]" />

            {/* SIZE PREVIEW ON HOVER */}
            {availableSizes.length > 0 && (
              <div
                className={`absolute bottom-3 left-3 right-3 z-20 rounded-2xl border border-gray-200 bg-white/95 px-3 py-2 shadow-sm backdrop-blur-md transition-all duration-300 ${
                  hovered
                    ? "translate-y-0 opacity-100"
                    : "pointer-events-none translate-y-3 opacity-0"
                }`}
              >
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-gray-500">
                  Sizes
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {availableSizes.slice(0, 5).map((size) => (
                    <span
                      key={size}
                      className="rounded-full border border-gray-200 bg-white px-2.5 py-1 text-[10px] font-medium text-gray-700"
                    >
                      {size}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </Link>

      {/* CONTENT */}
      <div className="p-3 sm:p-4">
        {/* KEEP ONLY PRODUCT NAME */}
        <Link to={`/product/${product.id}`}>
          <h3 className="line-clamp-1 text-sm sm:text-base font-semibold text-gray-900 transition-colors duration-300 group-hover:text-black">
            {product.name}
          </h3>
        </Link>

        {/* PRICE + STOCK */}
        <div className="mt-2 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-base sm:text-lg font-bold text-black">
                LKR {Number(product.price).toLocaleString()}
              </span>

              {hasSale && (
                <span className="text-xs text-gray-400 line-through">
                  LKR {Number(product.oldPrice).toLocaleString()}
                </span>
              )}
            </div>
          </div>

          <div className="shrink-0">
            {outOfStock ? (
              <span className="rounded-full bg-red-50 px-2.5 py-1 text-[10px] font-medium text-red-600">
                Sold out
              </span>
            ) : lowStock ? (
              <span className="rounded-full bg-[#f6ffe9] px-2.5 py-1 text-[10px] font-medium text-[#4f9d12]">
                {product.stock} left
              </span>
            ) : (
              <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[10px] font-medium text-gray-600">
                In stock
              </span>
            )}
          </div>
        </div>

        {/* BUTTON */}
        <Link
          to={`/product/${product.id}`}
          className="mt-4 flex w-full items-center justify-center rounded-2xl bg-black px-4 py-2.5 text-sm font-semibold text-white transition-all duration-300 hover:bg-[#62ff1f] hover:text-black"
        >
          View Details
        </Link>

        {/* MOBILE SIZE PREVIEW */}
        {availableSizes.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5 md:hidden">
            {availableSizes.slice(0, 4).map((size) => (
              <span
                key={size}
                className="rounded-full border border-gray-200 bg-white px-2.5 py-1 text-[10px] font-medium text-gray-600"
              >
                {size}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}