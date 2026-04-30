import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingBag,
  ClipboardList,
  Boxes,
  Tags,
  Layers3,
  PlusCircle,
  MessageSquare,
  Home,
  Image,
  Users,
  Settings,
  MapPin,
  Ruler,
  TicketPercent,
  FileText,
} from "lucide-react";

export default function AdminSidebar() {
  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-300 ${
      isActive
        ? "bg-black text-white shadow-md"
        : "text-gray-700 hover:bg-gray-100"
    }`;

  return (
    <div className="h-full overflow-y-auto px-4 py-6">
      <div className="mb-10">
        <h2 className="text-2xl font-bold tracking-wide text-black">RENORA</h2>
        <p className="text-sm text-gray-500 mt-1">Admin Panel</p>
      </div>

      <nav className="space-y-3">
        <NavLink to="/admin" end className={linkClass}>
          <LayoutDashboard size={18} />
          <span>Dashboard</span>
        </NavLink>

        <NavLink to="/admin/homepage" className={linkClass}>
          <Home size={18} />
          <span>Homepage</span>
        </NavLink>

        <NavLink to="/admin/store-settings" className={linkClass}>
          <Settings size={18} />
          <span>Store Settings</span>
        </NavLink>

        <NavLink to="/admin/pages" className={linkClass}>
          <FileText size={18} />
          <span>Pages CMS</span>
        </NavLink>

        <NavLink to="/admin/genesis" className={linkClass}>
          <Layers3 size={18} />
          <span>Genesis</span>
        </NavLink>

        <NavLink to="/admin/bestsellers" className={linkClass}>
          <Image size={18} />
          <span>Best Sellers</span>
        </NavLink>

        <NavLink to="/admin/coupons" className={linkClass}>
          <TicketPercent size={18} />
          <span>Coupons</span>
        </NavLink>

        <NavLink to="/admin/products" className={linkClass}>
          <ShoppingBag size={18} />
          <span>Products</span>
        </NavLink>

        <NavLink to="/admin/products/create" className={linkClass}>
          <PlusCircle size={18} />
          <span>Add Product</span>
        </NavLink>

        <NavLink to="/admin/orders" className={linkClass}>
          <ClipboardList size={18} />
          <span>Orders</span>
        </NavLink>

        <NavLink to="/admin/stock" className={linkClass}>
          <Boxes size={18} />
          <span>Stock</span>
        </NavLink>

        <NavLink to="/admin/reviews" className={linkClass}>
          <MessageSquare size={18} />
          <span>Reviews</span>
        </NavLink>

        <NavLink to="/admin/categories" className={linkClass}>
          <Tags size={18} />
          <span>Categories</span>
        </NavLink>

        <NavLink to="/admin/drops" className={linkClass}>
          <Layers3 size={18} />
          <span>Drops</span>
        </NavLink>

        <NavLink to="/admin/drop-subscribers" className={linkClass}>
          <Users size={18} />
          <span>Drop Subscribers</span>
        </NavLink>

        <NavLink to="/admin/shipping-zones" className={linkClass}>
          <MapPin size={18} />
          <span>Shipping Zones</span>
        </NavLink>

        <NavLink to="/admin/size-guides" className={linkClass}>
          <Ruler size={18} />
          <span>Size Guide</span>
        </NavLink>
      </nav>
    </div>
  );
}