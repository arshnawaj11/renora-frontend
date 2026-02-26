import React, { useState, useContext, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { ShoppingCart, Heart } from "lucide-react";
import { CartContext } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState(null);
  const [dropdown, setDropdown] = useState(false);
  const dropdownRef = useRef(null);
  const { cartCount } = useContext(CartContext);
  const { wishlist } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();

  const isHome = location.pathname === "/";

  useEffect(() => {
    const loadUser = () => {
      const storedUser = localStorage.getItem("renoraUser");
      if (storedUser) setUser(JSON.parse(storedUser));
      else setUser(null);
    };

    loadUser();

    const handleScroll = () => {
      if (isHome) setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);

    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);

    window.addEventListener("storage", loadUser);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("storage", loadUser);
    };
  }, [isHome]);

  const handleLogout = () => {
    localStorage.removeItem("renoraUser");
    setUser(null);
    window.dispatchEvent(new Event("storage"));
    navigate("/login");
  };

  const navbarClasses = isHome
    ? scrolled
      ? "bg-black/80 backdrop-blur-xl shadow-[0_4px_30px_rgba(0,0,0,0.2)] border-b border-[#62ff1f]/30 h-16"
      : "bg-transparent backdrop-blur-none border-b-0 h-20"
    : "bg-black/80 backdrop-blur-xl shadow-[0_4px_30px_rgba(0,0,0,0.2)] border-b border-[#62ff1f]/30 h-16";

  const logoHeight = isHome
    ? scrolled
      ? 80
      : 120
    : 80;

  return (
    <nav className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${navbarClasses}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-5 md:px-6 lg:px-8">
        
        {/* FIXED: removed flex-wrap */}
        <div className="flex items-center justify-between h-full">

          {/* Logo */}
          <Link to="/" className="flex items-center">
            <img
              src={scrolled || !isHome ? "/logo-light.png" : "/logo-dark.png"}
              alt="Renora"
              style={{ height: `${logoHeight}px`, maxHeight: "120px" }}  // FIXED mobile overflow
              className="w-auto object-contain transition-all duration-500 hover:scale-110"
            />
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex space-x-8 lg:space-x-10 font-medium">
            {["Home", "Shop", "About", "Contact"].map((item) => (
              <Link
                key={item}
                to={item === "Home" ? "/" : `/${item.toLowerCase()}`}
                className={`relative group tracking-wide transition-all duration-300 ${
                  scrolled || !isHome
                    ? "text-white hover:text-[#62ff1f]"
                    : "text-gray-100 hover:text-[#62ff1f]"
                }`}
              >
                {item}
                <span className="absolute left-0 -bottom-1 w-0 h-[2px] bg-[#62ff1f] group-hover:w-full transition-all duration-300"></span>
              </Link>
            ))}
          </div>

          {/* Desktop Right */}
          <div className="hidden md:flex items-center space-x-4 sm:space-x-5">

            {/* Wishlist */}
            <Link
              to="/wishlist"
              className={`relative group flex items-center justify-center backdrop-blur-sm p-2 rounded-full hover:bg-[#62ff1f]/10 hover:shadow-[0_0_15px_#62ff1f60] transition-all duration-300 ${
                scrolled || !isHome ? "bg-white/60" : "bg-white/40"
              }`}
            >
              <Heart
                className={`h-3 w-3 transition-all duration-300 ${
                  scrolled || !isHome
                    ? "text-white group-hover:text-[#62ff1f]"
                    : "text-gray-100 group-hover:text-[#62ff1f]"
                }`}
              />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full shadow-md">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link
              to="/cart"
              className={`relative group flex items-center justify-center backdrop-blur-sm p-2 rounded-full hover:bg-[#62ff1f]/10 hover:shadow-[0_0_15px_#62ff1f60] transition-all duration-300 ${
                scrolled || !isHome ? "bg-white/60" : "bg-white/40"
              }`}
            >
              <ShoppingCart
                className={`h-3 w-3 transition-all duration-300 ${
                  scrolled || !isHome
                    ? "text-white group-hover:text-[#62ff1f]"
                    : "text-gray-100 group-hover:text-[#62ff1f]"
                }`}
              />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#62ff1f] text-black text-[10px] font-bold px-1.5 py-0.5 rounded-full shadow-md">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Login/Profile */}
            {!user ? (
              <>
                <Link
                  to="/login"
                  className={`relative font-medium group transition-all duration-300 ${
                    scrolled || !isHome
                      ? "text-white hover:text-[#62ff1f]"
                      : "text-gray-100 hover:text-[#62ff1f]"
                  }`}
                >
                  Login
                  <span className="absolute left-0 bottom-0 w-0 h-[2px] bg-[#62ff1f] group-hover:w-full transition-all duration-300"></span>
                </Link>

                <Link
                  to="/signup"
                  className="relative px-3 py-1 bg-gradient-to-r from-[#62ff1f] to-[#a8ff78] rounded-full font-semibold text-black hover:shadow-[0_0_20px_#62ff1f] transition-all duration-300 hover:scale-105"
                >
                  Sign Up
                </Link>
              </>
            ) : (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdown(!dropdown)}
                  className={`flex items-center justify-center w-10 h-10 rounded-full border border-[#62ff1f]/40 backdrop-blur-sm hover:shadow-[0_0_15px_#62ff1f60] transition-all duration-300 overflow-hidden ${
                    scrolled || !isHome ? "bg-black/60" : "bg-white/40"
                  }`}
                >
                  {user.avatar ? (
                    <img src={user.avatar} alt="avatar" className="w-full h-full object-cover" />
                  ) : (
                    <span
                      className={`uppercase font-semibold text-sm ${
                        scrolled || !isHome ? "text-white" : "text-gray-100"
                      }`}
                    >
                      {user.name ? user.name.charAt(0) : "U"}
                    </span>
                  )}
                </button>

                {dropdown && (
                  <div className="absolute right-0 mt-3 w-44 bg-white/95 backdrop-blur-lg border border-[#62ff1f]/40 rounded-xl shadow-xl py-2">
                    <div className="px-4 py-2 text-sm text-gray-700 font-semibold border-b border-[#62ff1f]/20">
                      Hi, {user.name || "User"} 👋
                    </div>
                    <Link
                      to="/profile"
                      className="block px-4 py-2 text-sm text-gray-800 hover:text-[#62ff1f] hover:bg-[#62ff1f]/10"
                      onClick={() => setDropdown(false)}
                    >
                      Profile
                    </Link>
                    <Link
                      to="/orders"
                      className="block px-4 py-2 text-sm text-gray-800 hover:text-[#62ff1f] hover:bg-[#62ff1f]/10"
                      onClick={() => setDropdown(false)}
                    >
                      My Orders
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-100"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>


        </div>
      </div>

      {/* Bottom Instagram-Style Navbar */}
      <div className="md:hidden fixed bottom-0 left-0 w-full bg-black/90 backdrop-blur-xl border-t border-[#62ff1f]/30 z-50">
        <div className="flex justify-between items-center px-6 py-3">

          <Link to="/" className="flex flex-col items-center text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2"
              viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M3 9.75L12 4l9 5.75V20a2 2 0 01-2 2h-5v-7H10v7H5a2 2 0 01-2-2V9.75z" />
            </svg>
          </Link>

          <Link to="/cart" className="relative flex flex-col items-center text-white">
            <ShoppingCart className="w-6 h-6" />
            {cartCount > 0 && (
              <span className="absolute -top-1 right-0 bg-[#62ff1f] text-black text-[10px] font-bold px-1 rounded-full">
                {cartCount}
              </span>
            )}
          </Link>

          <Link to="/" className="flex items-center justify-center">
            <img src="/logo-light.png" className="h-9 w-auto object-contain" />
          </Link>

          <Link to="/wishlist" className="relative flex flex-col items-center text-white">
            <Heart className="w-6 h-6" />
            {wishlist.length > 0 && (
              <span className="absolute -top-1 right-0 bg-red-500 text-white text-[10px] font-bold px-1 rounded-full">
                {wishlist.length}
              </span>
            )}
          </Link>

          <button onClick={() => setOpen(!open)} className="text-white">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7"
              viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="2">
              {open ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M4 8h16M4 16h16"/>
              )}
            </svg>
          </button>

        </div>
      </div>

      {/* Mobile Dropdown */}
      {open && (
        <div
          className={`md:hidden border-t border-[#62ff1f]/30 shadow-lg transition-all duration-500 ${
            scrolled || !isHome ? "bg-black/90" : "bg-white/90"
          }`}
        >
          <div className="px-6 pt-4 pb-6 space-y-3">
            {["Home", "Shop", "About", "Contact"].map((item) => (
              <Link
                key={item}
                to={item === "Home" ? "/" : `/${item.toLowerCase()}`}
                className={`block px-2 py-2 font-medium ${
                  scrolled || !isHome ? "text-black" : "text-gray-800"
                } hover:text-[#62ff1f]`}
                onClick={() => setOpen(false)}
              >
                {item}
              </Link>
            ))}

            {!user ? (
              <>
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="block text-gray-800 hover:text-[#62ff1f]"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setOpen(false)}
                  className="block text-gray-800 hover:text-[#62ff1f]"
                >
                  Sign Up
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/profile"
                  onClick={() => setOpen(false)}
                  className="block text-gray-800 hover:text-[#62ff1f]"
                >
                  Profile
                </Link>
                <Link
                  to="/orders"
                  onClick={() => setOpen(false)}
                  className="block text-gray-800 hover:text-[#62ff1f]"
                >
                  My Orders
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    setOpen(false);
                  }}
                  className="block w-full text-left text-gray-800 hover:text-red-500"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      )}

    </nav>
  );
}
