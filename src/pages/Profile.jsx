import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { User, Heart, ShoppingCart, MapPin, LogOut } from "lucide-react";

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);

  // ✅ load user + listen for updates (fix #1)
  useEffect(() => {
    const loadUser = () => {
      const raw = localStorage.getItem("renoraUser");
      if (!raw) {
        navigate("/login");
        return;
      }
      try {
        setUser(JSON.parse(raw));
      } catch {
        localStorage.removeItem("renoraUser");
        navigate("/login");
      }
    };

    loadUser();
    // ✅ listen to login/logout from other components (instant update)
    window.addEventListener("storage", loadUser);
    return () => window.removeEventListener("storage", loadUser);
  }, [navigate]);

  // ✅ Load or seed orders
  useEffect(() => {
    const storedOrders = localStorage.getItem("renoraOrders");
    if (storedOrders) {
      setOrders(JSON.parse(storedOrders));
    } else {
      const sample = [
        { id: "ORD-1001", date: "2025-10-20", status: "Pending", total: 10990 },
        { id: "ORD-1000", date: "2025-09-02", status: "Delivered", total: 8990 },
      ];
      localStorage.setItem("renoraOrders", JSON.stringify(sample));
      setOrders(sample);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("renoraUser");
    localStorage.removeItem("renoraOrders");
    // ✅ notify Navbar instantly (frontend only)
    window.dispatchEvent(new Event("storage"));
    navigate("/login");
  };

  if (!user) return null;

  const fmt = (n) => `LKR ${Number(n).toLocaleString("en-LK")}`;

  return (
    <div className="min-h-screen bg-white text-gray-900 pt-20 px-3 sm:px-6">
      <div className="max-w-7xl mx-auto">
        {/* ✅ make grid mobile-friendly (fix #3) */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 sm:gap-8">
          {/* Sidebar */}
          <motion.aside
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="col-span-1 bg-white border border-gray-100 rounded-2xl p-5 shadow-sm md:sticky md:top-28"
          >
            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-[#f7fff7] border border-[#62ff1f]/20 text-2xl font-bold text-[#062014]">
                {user.name
                  ? user.name.split(" ").map((s) => s[0]).slice(0, 2).join("").toUpperCase()
                  : "U"}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800">{user.name}</h3>
                <p className="text-sm text-gray-600">{user.email}</p>
              </div>
            </div>

            <nav className="space-y-2 text-sm sm:text-base">
              <Link to="/profile" className="flex items-center gap-3 px-3 py-2 rounded-md font-medium bg-[#62ff1f]/10 text-[#062014] hover:bg-[#62ff1f]/20 transition">
                <User className="w-4 h-4" /> Profile
              </Link>
              <Link to="/wishlist" className="flex items-center gap-3 px-3 py-2 rounded-md text-gray-700 hover:bg-gray-50 transition">
                <Heart className="w-4 h-4 text-[#ff5c7a]" /> My Wishlist
              </Link>
              <Link to="/orders" className="flex items-center gap-3 px-3 py-2 rounded-md text-gray-700 hover:bg-gray-50 transition">
                <ShoppingCart className="w-4 h-4" /> My Orders
              </Link>
              <Link to="/addresses" className="flex items-center gap-3 px-3 py-2 rounded-md text-gray-700 hover:bg-gray-50 transition">
                <MapPin className="w-4 h-4" /> Addresses
              </Link>
              <button
                onClick={handleLogout}
                className="w-full mt-4 flex items-center gap-3 justify-center px-3 py-2 rounded-full bg-[#62ff1f] text-black font-semibold hover:brightness-95 transition"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </nav>

            <div className="mt-6 text-xs text-gray-500">
              <p>
                Member since: <span className="font-medium text-gray-700">2025</span>
              </p>
            </div>
          </motion.aside>

          {/* Main content */}
          <main className="col-span-1 md:col-span-3">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="bg-white border border-gray-100 rounded-2xl p-5 sm:p-6 shadow-sm mb-6 sm:mb-8"
            >
              <h2 className="text-2xl font-bold mb-3 text-gray-800">Account Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { label: "Full name", value: user.name },
                  { label: "Email", value: user.email },
                  { label: "Phone", value: user.phone || "-" },
                  { label: "Saved addresses", value: user.address || "No addresses yet" },
                ].map((field, i) => (
                  <div key={i} className="p-4 rounded-xl bg-gray-50">
                    <p className="text-sm text-gray-500">{field.label}</p>
                    <p className="font-medium text-gray-800">{field.value}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.section
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="bg-white border border-gray-100 rounded-2xl p-5 sm:p-6 shadow-sm"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-gray-800">Recent Orders</h2>
                <Link to="/orders" className="text-sm text-[#62ff1f] font-medium hover:underline">
                  View all
                </Link>
              </div>

              {orders.length === 0 ? (
                <div className="text-center py-12 text-gray-600">
                  No orders yet — start shopping!
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((o) => (
                    <div
                      key={o.id}
                      className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 rounded-lg border border-gray-50 hover:shadow-md transition"
                    >
                      <div className="mb-2 sm:mb-0">
                        <p className="font-semibold text-gray-800">{o.id}</p>
                        <p className="text-sm text-gray-500">{o.date}</p>
                      </div>
                      <div className="text-right">
                        <p className={`font-semibold ${o.status === "Delivered" ? "text-green-600" : "text-yellow-600"}`}>
                          {o.status}
                        </p>
                        <p className="text-sm text-gray-600">{fmt(o.total)}</p>
                        <div className="mt-2 flex gap-2 justify-end">
                          <button
                            onClick={() => {
                              localStorage.setItem("lastViewedOrder", JSON.stringify(o));
                              navigate(`/orders/${o.id}`);
                            }}
                            className="text-sm px-3 py-1 rounded-full border border-gray-200 hover:bg-gray-50 text-gray-800"
                          >
                            View
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.section>
          </main>
        </div>
      </div>
    </div>
  );
}
