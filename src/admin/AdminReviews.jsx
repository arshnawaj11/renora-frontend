import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      setLoading(true);

      const res = await axios.get("http://127.0.0.1:8000/api/admin/reviews", {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      setReviews(res.data);
    } catch (error) {
      console.error("Fetch reviews error:", error);
      alert("Failed to load reviews");
    } finally {
      setLoading(false);
    }
  };

  const toggleApprove = async (id) => {
    try {
      await axios.put(
        `http://127.0.0.1:8000/api/admin/reviews/${id}/approve`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      fetchReviews();
    } catch (error) {
      console.error("Approve error:", error.response?.data || error);
      alert(error.response?.data?.message || "Failed to update approval");
    }
  };

  const toggleHomepage = async (id) => {
    try {
      await axios.put(
        `http://127.0.0.1:8000/api/admin/reviews/${id}/homepage`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      fetchReviews();
    } catch (error) {
      console.error("Homepage toggle error:", error.response?.data || error);
      alert(error.response?.data?.message || "Failed to update homepage status");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this review?")) return;

    try {
      await axios.delete(
        `http://127.0.0.1:8000/api/admin/reviews/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      fetchReviews();
    } catch (error) {
      console.error("Delete review error:", error.response?.data || error);
      alert("Failed to delete review");
    }
  };

  const filteredReviews = useMemo(() => {
    return reviews.filter((review) => {
      const searchText = `${review.user?.name || ""} ${review.product?.name || ""} ${review.comment || ""}`.toLowerCase();
      const matchesSearch = searchText.includes(search.toLowerCase());

      if (filter === "approved") return matchesSearch && review.is_approved;
      if (filter === "homepage") return matchesSearch && review.show_on_homepage;
      if (filter === "pending") return matchesSearch && !review.is_approved;

      return matchesSearch;
    });
  }, [reviews, search, filter]);

  if (loading) {
    return <div className="p-6 md:p-8 text-lg font-medium">Loading reviews...</div>;
  }

  return (
    <div className="p-6 md:p-8 bg-[#f8f9fb] min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-black">Review Management</h1>
        <p className="text-gray-500 mt-1">
          Approve reviews and choose which ones appear on homepage
        </p>
      </div>

      {/* FILTER BAR */}
      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-5 mb-6">
        <div className="flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
          <input
            type="text"
            placeholder="Search by user, product, or comment..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full lg:max-w-md h-11 rounded-xl border border-gray-300 px-4 outline-none focus:ring-2 focus:ring-black"
          />

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setFilter("all")}
              className={`px-4 py-2 rounded-xl border text-sm font-medium ${
                filter === "all"
                  ? "bg-black text-white border-black"
                  : "bg-white text-gray-700 border-gray-300"
              }`}
            >
              All
            </button>

            <button
              onClick={() => setFilter("pending")}
              className={`px-4 py-2 rounded-xl border text-sm font-medium ${
                filter === "pending"
                  ? "bg-black text-white border-black"
                  : "bg-white text-gray-700 border-gray-300"
              }`}
            >
              Pending
            </button>

            <button
              onClick={() => setFilter("approved")}
              className={`px-4 py-2 rounded-xl border text-sm font-medium ${
                filter === "approved"
                  ? "bg-black text-white border-black"
                  : "bg-white text-gray-700 border-gray-300"
              }`}
            >
              Approved
            </button>

            <button
              onClick={() => setFilter("homepage")}
              className={`px-4 py-2 rounded-xl border text-sm font-medium ${
                filter === "homepage"
                  ? "bg-black text-white border-black"
                  : "bg-white text-gray-700 border-gray-300"
              }`}
            >
              Homepage
            </button>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
        {filteredReviews.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No reviews found</div>
        ) : (
          <div className="overflow-auto">
            <table className="w-full min-w-[1100px]">
              <thead className="bg-gray-50 text-gray-600 text-xs uppercase">
                <tr>
                  <th className="px-6 py-4 text-left">User</th>
                  <th className="px-6 py-4 text-left">Product</th>
                  <th className="px-6 py-4 text-left">Rating</th>
                  <th className="px-6 py-4 text-left">Comment</th>
                  <th className="px-6 py-4 text-left">Status</th>
                  <th className="px-6 py-4 text-left">Homepage</th>
                  <th className="px-6 py-4 text-left">Date</th>
                  <th className="px-6 py-4 text-left">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredReviews.map((review) => (
                  <tr
                    key={review.id}
                    className="border-t border-gray-100 hover:bg-gray-50"
                  >
                    <td className="px-6 py-4 font-medium text-black">
                      {review.user?.name || "Customer"}
                    </td>

                    <td className="px-6 py-4 text-gray-700">
                      {review.product?.name || "-"}
                    </td>

                    <td className="px-6 py-4 text-gray-700">
                      {"⭐".repeat(review.rating)}
                    </td>

                    <td className="px-6 py-4 text-gray-700 max-w-[300px]">
                      <p className="line-clamp-2">{review.comment}</p>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          review.is_approved
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {review.is_approved ? "Approved" : "Pending"}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          review.show_on_homepage
                            ? "bg-blue-100 text-blue-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {review.show_on_homepage ? "Shown" : "Hidden"}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-gray-500 text-sm">
                      {review.created_at
                        ? new Date(review.created_at).toLocaleDateString()
                        : "-"}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => toggleApprove(review.id)}
                          className="px-3 py-2 rounded-xl bg-black text-white text-sm font-medium hover:bg-gray-800"
                        >
                          {review.is_approved ? "Unapprove" : "Approve"}
                        </button>

                        <button
                          onClick={() => toggleHomepage(review.id)}
                          className="px-3 py-2 rounded-xl bg-green-600 text-white text-sm font-medium hover:bg-green-700"
                        >
                          {review.show_on_homepage ? "Hide Home" : "Show Home"}
                        </button>

                        <button
                          onClick={() => handleDelete(review.id)}
                          className="px-3 py-2 rounded-xl bg-red-500 text-white text-sm font-medium hover:bg-red-600"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}