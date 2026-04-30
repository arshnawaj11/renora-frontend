import React, { useEffect, useState } from "react";
import axios from "axios";
import { Trash2, Users } from "lucide-react";

export default function AdminDropSubscribers() {
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  const fetchSubscribers = async () => {
    try {
      const res = await axios.get(
        "http://127.0.0.1:8000/api/admin/drop-subscribers",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setSubscribers(res.data || []);
    } catch (err) {
      console.error("Error fetching subscribers:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscribers();
  }, []);

  const deleteSubscriber = async (id) => {
    if (!window.confirm("Delete this subscriber?")) return;

    try {
      await axios.delete(
        `http://127.0.0.1:8000/api/admin/drop-subscribers/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setSubscribers((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Delete failed");
    }
  };

  if (loading) {
    return <div className="text-gray-600">Loading subscribers...</div>;
  }

  return (
    <div>
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-11 h-11 rounded-2xl bg-black text-[#62ff1f] flex items-center justify-center">
            <Users size={22} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-black">
              Drop Subscribers
            </h1>
            <p className="text-gray-500 text-sm">
              Customers who joined Renora drops.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex justify-between items-center">
          <h2 className="font-bold text-lg">Subscribers List</h2>
          <span className="px-4 py-1 rounded-full bg-[#62ff1f]/15 text-[#329100] text-sm font-semibold">
            Total: {subscribers.length}
          </span>
        </div>

        {subscribers.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            No drop subscribers yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="text-left px-5 py-4">Name</th>
                  <th className="text-left px-5 py-4">Email</th>
                  <th className="text-left px-5 py-4">Phone</th>
                  <th className="text-left px-5 py-4">Drop</th>
                  <th className="text-left px-5 py-4">Joined Date</th>
                  <th className="text-right px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {subscribers.map((item) => (
                  <tr
                    key={item.id}
                    className="border-t border-gray-100 hover:bg-gray-50 transition"
                  >
                    <td className="px-5 py-4 font-semibold text-black">
                      {item.name}
                    </td>
                    <td className="px-5 py-4 text-gray-600">{item.email}</td>
                    <td className="px-5 py-4 text-gray-600">
                      {item.phone || "-"}
                    </td>
                    <td className="px-5 py-4">
                      <span className="px-3 py-1 rounded-full bg-black text-[#62ff1f] text-xs font-semibold">
                        {item.drop?.name || "General"}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-gray-600">
                      {new Date(item.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => deleteSubscriber(item.id)}
                        className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition"
                      >
                        <Trash2 size={15} />
                        Delete
                      </button>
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