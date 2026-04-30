import React, { useEffect, useState } from "react";
import axios from "axios";

export default function AdminPages() {
  const [loading, setLoading] = useState(false);
  const [pages, setPages] = useState({
    shipping: "",
    returns: "",
    faq: "",
  });

  const token = localStorage.getItem("renoraToken");

  // FETCH DATA
  const fetchPages = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/pages");
      setPages(res.data);
    } catch (err) {
      console.error("Fetch pages error:", err);
    }
  };

  useEffect(() => {
    fetchPages();
  }, []);

  // SAVE DATA
  const handleSave = async () => {
    try {
      setLoading(true);

      await axios.put(
        "http://127.0.0.1:8000/api/admin/pages",
        pages,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Pages updated successfully");
    } catch (err) {
      console.error("Save error:", err);
      alert("Failed to update pages");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-6">
      <h1 className="text-3xl font-bold">Pages CMS</h1>

      {/* SHIPPING */}
      <div className="bg-white p-6 rounded-2xl shadow">
        <h2 className="font-semibold mb-3 text-lg">Shipping Info</h2>
        <textarea
          value={pages.shipping}
          onChange={(e) =>
            setPages({ ...pages, shipping: e.target.value })
          }
          className="w-full border p-3 rounded-lg min-h-[150px]"
        />
      </div>

      {/* RETURNS */}
      <div className="bg-white p-6 rounded-2xl shadow">
        <h2 className="font-semibold mb-3 text-lg">Returns Policy</h2>
        <textarea
          value={pages.returns}
          onChange={(e) =>
            setPages({ ...pages, returns: e.target.value })
          }
          className="w-full border p-3 rounded-lg min-h-[150px]"
        />
      </div>

      {/* FAQ */}
      <div className="bg-white p-6 rounded-2xl shadow">
        <h2 className="font-semibold mb-3 text-lg">FAQ</h2>
        <textarea
          value={pages.faq}
          onChange={(e) =>
            setPages({ ...pages, faq: e.target.value })
          }
          className="w-full border p-3 rounded-lg min-h-[150px]"
        />
      </div>

      {/* SAVE BUTTON */}
      <button
        onClick={handleSave}
        disabled={loading}
        className="bg-black text-white px-6 py-3 rounded-full hover:bg-[#62ff1f] hover:text-black transition"
      >
        {loading ? "Saving..." : "Save Pages"}
      </button>
    </div>
  );
}