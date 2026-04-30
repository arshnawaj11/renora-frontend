import React, { useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import AOS from "aos";
import "aos/dist/aos.css";

import ScrollToTopButton from "./components/ScrollToTopButton";
import Navbar from "./components/Navbar";
import SmartTopBar from "./components/SmartTopBar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import PromoPopup from "./components/PromoPopup";

import Home from "./pages/Home";
import About from "./pages/About";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Contact from "./pages/Contact";
import Shop from "./pages/Shop";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import OrderConfirmation from "./pages/OrderConfirmation";
import Wishlist from "./pages/Wishlist";
import Profile from "./pages/Profile";
import Orders from "./pages/Orders";
import OrderDetails from "./pages/OrderDetails";
import Addresses from "./pages/Addresses";

import Shipping from "./pages/Shipping";
import Returns from "./pages/Returns";
import FAQ from "./pages/FAQ";

import AdminLayout from "./admin/AdminLayout";
import AdminHome from "./admin/AdminHome";
import AdminProducts from "./admin/AdminProducts";
import AdminAddProduct from "./admin/AdminAddProduct";
import AdminEditProduct from "./admin/AdminEditProduct";
import AdminOrders from "./admin/AdminOrders";
import AdminOrderDetails from "./admin/AdminOrderDetails";
import AdminStock from "./admin/AdminStock";
import AdminCategories from "./admin/AdminCategories";
import AdminDrops from "./admin/AdminDrops";
import AdminReviews from "./admin/AdminReviews";
import AdminHomepage from "./admin/AdminHomepage";
import AdminBestsellers from "./admin/AdminBestsellers";
import AdminGenesis from "./admin/AdminGenesis";
import AdminDropSubscribers from "./admin/AdminDropSubscribers";
import AdminStoreSettings from "./admin/AdminStoreSettings";
import AdminLogin from "./admin/AdminLogin";
import AdminShippingZones from "./admin/AdminShippingZones";
import AdminSizeGuides from "./admin/AdminSizeGuides";
import AdminCoupons from "./admin/AdminCoupons";
import AdminPages from "./admin/AdminPages";

function AppContent() {
  const location = useLocation();

  const isAdminDashboardRoute =
    location.pathname === "/admin" || location.pathname.startsWith("/admin/");
  const isAdminLoginRoute = location.pathname === "/admin/login";
  const hideMainLayout = isAdminDashboardRoute || isAdminLoginRoute;

  return (
    <div className="bg-white min-h-screen text-gray-900 flex flex-col">
      {!hideMainLayout && <SmartTopBar />}
      {!hideMainLayout && <Navbar />}
      {!hideMainLayout && <PromoPopup />}

      <div className={`${!hideMainLayout ? "pt-20" : ""} flex-grow`}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<ProductDetails />} />

          <Route path="/shipping" element={<Shipping />} />
          <Route path="/returns" element={<Returns />} />
          <Route path="/faq" element={<FAQ />} />

          <Route path="/admin/login" element={<AdminLogin />} />

          <Route
            path="/cart"
            element={
              <ProtectedRoute>
                <Cart />
              </ProtectedRoute>
            }
          />

          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <Checkout />
              </ProtectedRoute>
            }
          />

          <Route
            path="/order-success"
            element={
              <ProtectedRoute>
                <OrderConfirmation />
              </ProtectedRoute>
            }
          />

          <Route
            path="/wishlist"
            element={
              <ProtectedRoute>
                <Wishlist />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <Orders />
              </ProtectedRoute>
            }
          />

          <Route
            path="/orders/:id"
            element={
              <ProtectedRoute>
                <OrderDetails />
              </ProtectedRoute>
            }
          />

          <Route
            path="/addresses"
            element={
              <ProtectedRoute>
                <Addresses />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }
          >
            <Route index element={<AdminHome />} />
            <Route path="homepage" element={<AdminHomepage />} />
            <Route path="store-settings" element={<AdminStoreSettings />} />
            <Route path="pages" element={<AdminPages />} />
            <Route path="genesis" element={<AdminGenesis />} />
            <Route path="bestsellers" element={<AdminBestsellers />} />
            <Route path="coupons" element={<AdminCoupons />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="products/create" element={<AdminAddProduct />} />
            <Route path="products/edit/:id" element={<AdminEditProduct />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="orders/:id" element={<AdminOrderDetails />} />
            <Route path="stock" element={<AdminStock />} />
            <Route path="reviews" element={<AdminReviews />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="drops" element={<AdminDrops />} />
            <Route path="drop-subscribers" element={<AdminDropSubscribers />} />
            <Route path="shipping-zones" element={<AdminShippingZones />} />
            <Route path="size-guides" element={<AdminSizeGuides />} />
          </Route>
        </Routes>
      </div>

      {!hideMainLayout && <ScrollToTopButton />}
      {!hideMainLayout && <Footer />}
    </div>
  );
}

function App() {
  useEffect(() => {
    AOS.init({ duration: 1000, easing: "ease-in-out", once: true });
  }, []);

  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;