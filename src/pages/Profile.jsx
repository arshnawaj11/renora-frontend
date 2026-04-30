import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { User, Heart, ShoppingCart, MapPin, LogOut, Lock } from "lucide-react";
import axios from "axios";
import toast from "react-hot-toast";

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    current_password: "",
    new_password: "",
    new_password_confirmation: "",
  });

  useEffect(() => {
    const loadUser = () => {
      const raw = localStorage.getItem("renoraUser");

      if (!raw) {
        navigate("/login");
        return;
      }

      try {
        const parsed = JSON.parse(raw);
        setUser(parsed);

        setForm({
          name: parsed.name || "",
          email: parsed.email || "",
        });
      } catch {
        localStorage.removeItem("renoraUser");
        localStorage.removeItem("renoraToken");
        navigate("/login");
      }
    };

    loadUser();
    window.addEventListener("storage", loadUser);

    return () => window.removeEventListener("storage", loadUser);
  }, [navigate]);

  useEffect(() => {
    const fetchRecentOrders = async () => {
      const token = localStorage.getItem("renoraToken");

      if (!token) {
        setLoadingOrders(false);
        return;
      }

      try {
        const res = await axios.get("http://127.0.0.1:8000/api/orders", {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        });

        setOrders(res.data.slice(0, 3));
      } catch (error) {
        console.error(
          "Error fetching profile orders:",
          error.response?.data || error.message
        );
      } finally {
        setLoadingOrders(false);
      }
    };

    fetchRecentOrders();
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("renoraToken");

    try {
      const res = await axios.put("http://127.0.0.1:8000/api/profile", form, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      localStorage.setItem("renoraUser", JSON.stringify(res.data.user));
      setUser(res.data.user);

      toast.success("Profile updated successfully ✅");
    } catch (error) {
      console.error(error.response?.data || error.message);

      if (error.response?.data?.errors) {
        const firstError = Object.values(error.response.data.errors)[0][0];
        toast.error(firstError);
      } else {
        toast.error("Update failed");
      }
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("renoraToken");

    if (!token) {
      toast.error("Please login first");
      navigate("/login");
      return;
    }

    try {
      setPasswordLoading(true);

      const res = await axios.post(
        "http://127.0.0.1:8000/api/change-password",
        passwordForm,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      toast.success(res.data.message || "Password updated successfully ✅");

      setPasswordForm({
        current_password: "",
        new_password: "",
        new_password_confirmation: "",
      });
    } catch (error) {
      console.error(error.response?.data || error.message);

      if (error.response?.data?.errors) {
        const firstError = Object.values(error.response.data.errors)[0][0];
        toast.error(firstError);
      } else {
        toast.error(error.response?.data?.message || "Password update failed");
      }
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleLogout = async () => {
    const token = localStorage.getItem("renoraToken");

    try {
      if (token) {
        await axios.post(
          "http://127.0.0.1:8000/api/logout",
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/json",
            },
          }
        );
      }
    } catch (error) {
      console.error("Logout error:", error.response?.data || error.message);
    } finally {
      localStorage.removeItem("renoraUser");
      localStorage.removeItem("renoraToken");
      window.dispatchEvent(new Event("storage"));
      toast.success("Logged out successfully");
      navigate("/login");
    }
  };

  if (!user) return null;

  const fmt = (n) => `LKR ${Number(n).toLocaleString("en-LK")}`;

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "delivered":
        return "text-green-600";
      case "shipped":
        return "text-blue-600";
      case "cancelled":
        return "text-red-600";
      default:
        return "text-yellow-600";
    }
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 pt-20 px-3 sm:px-6 font-[Poppins]">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 sm:gap-8">
          <motion.aside
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="col-span-1 bg-white border border-gray-100 rounded-2xl p-5 shadow-sm md:sticky md:top-28"
          >
            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-[#f7fff7] border border-[#62ff1f]/20 text-2xl font-bold text-[#062014]">
                {user.name
                  ? user.name
                      .split(" ")
                      .map((s) => s[0])
                      .slice(0, 2)
                      .join("")
                      .toUpperCase()
                  : "U"}
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-800">
                  {user.name}
                </h3>
                <p className="text-sm text-gray-600">{user.email}</p>
              </div>
            </div>

            <nav className="space-y-2 text-sm sm:text-base">
              <Link
                to="/profile"
                className="flex items-center gap-3 px-3 py-2 rounded-md font-medium bg-[#62ff1f]/10 text-[#062014] hover:bg-[#62ff1f]/20 transition"
              >
                <User className="w-4 h-4" /> Profile
              </Link>

              <Link
                to="/wishlist"
                className="flex items-center gap-3 px-3 py-2 rounded-md text-gray-700 hover:bg-gray-50 transition"
              >
                <Heart className="w-4 h-4 text-[#ff5c7a]" /> My Wishlist
              </Link>

              <Link
                to="/orders"
                className="flex items-center gap-3 px-3 py-2 rounded-md text-gray-700 hover:bg-gray-50 transition"
              >
                <ShoppingCart className="w-4 h-4" /> My Orders
              </Link>

              <Link
                to="/addresses"
                className="flex items-center gap-3 px-3 py-2 rounded-md text-gray-700 hover:bg-gray-50 transition"
              >
                <MapPin className="w-4 h-4" /> Addresses
              </Link>

              <button
                onClick={handleLogout}
                className="w-full mt-4 flex items-center gap-3 justify-center px-3 py-2 rounded-full bg-[#62ff1f] text-black font-semibold hover:brightness-95 transition"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </nav>
          </motion.aside>

          <main className="col-span-1 md:col-span-3">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="bg-white border border-gray-100 rounded-2xl p-5 sm:p-6 shadow-sm mb-6 sm:mb-8"
            >
              <h2 className="text-2xl font-bold mb-4 text-gray-800">
                Edit Profile
              </h2>

              <form onSubmit={handleUpdate} className="space-y-4">
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Full Name"
                  className="w-full border rounded-xl px-4 py-3"
                  required
                />

                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="Email"
                  className="w-full border rounded-xl px-4 py-3"
                  required
                />

                <button
                  type="submit"
                  className="bg-[#62ff1f] w-full py-3 rounded-full font-semibold"
                >
                  Update Profile
                </button>
              </form>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="bg-white border border-gray-100 rounded-2xl p-5 sm:p-6 shadow-sm mb-6 sm:mb-8"
            >
              <div className="flex items-center gap-2 mb-4">
                <Lock className="w-5 h-5 text-gray-700" />
                <h2 className="text-2xl font-bold text-gray-800">
                  Change Password
                </h2>
              </div>

              <form onSubmit={handleChangePassword} className="space-y-4">
                <input
                  type="password"
                  value={passwordForm.current_password}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      current_password: e.target.value,
                    })
                  }
                  placeholder="Current Password"
                  className="w-full border rounded-xl px-4 py-3"
                  required
                />

                <input
                  type="password"
                  value={passwordForm.new_password}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      new_password: e.target.value,
                    })
                  }
                  placeholder="New Password"
                  className="w-full border rounded-xl px-4 py-3"
                  required
                />

                <input
                  type="password"
                  value={passwordForm.new_password_confirmation}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      new_password_confirmation: e.target.value,
                    })
                  }
                  placeholder="Confirm New Password"
                  className="w-full border rounded-xl px-4 py-3"
                  required
                />

                <button
                  type="submit"
                  disabled={passwordLoading}
                  className="bg-black text-white w-full py-3 rounded-full font-semibold hover:bg-[#62ff1f] hover:text-black transition disabled:opacity-70"
                >
                  {passwordLoading ? "Updating..." : "Update Password"}
                </button>
              </form>
            </motion.div>

            <motion.section
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="bg-white border border-gray-100 rounded-2xl p-5 sm:p-6 shadow-sm"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-gray-800">
                  Recent Orders
                </h2>
                <Link
                  to="/orders"
                  className="text-sm text-[#62ff1f] font-medium hover:underline"
                >
                  View all
                </Link>
              </div>

              {loadingOrders ? (
                <div className="text-center py-10 text-gray-600">
                  Loading orders...
                </div>
              ) : orders.length === 0 ? (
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
                        <p className="font-semibold text-gray-800">#{o.id}</p>
                        <p className="text-sm text-gray-500">
                          {new Date(o.created_at).toLocaleDateString("en-LK")}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className={`font-semibold ${getStatusStyle(o.status)}`}>
                          {o.status}
                        </p>
                        <p className="text-sm text-gray-600">
                          {fmt(o.total_amount)}
                        </p>

                        <div className="mt-2 flex gap-2 justify-end">
                          <button
                            onClick={() => navigate("/orders")}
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