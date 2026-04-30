import React, { useEffect, useState } from "react";
import axios from "axios";
import { MapPin, Plus, Trash2, Save } from "lucide-react";

export default function AdminShippingZones() {
  const token = localStorage.getItem("token");

  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);

  const [newZone, setNewZone] = useState({
    district_name: "",
    shipping_fee: "",
  });

  const fetchZones = async () => {
    try {
      const res = await axios.get(
        "http://127.0.0.1:8000/api/admin/shipping-zones",
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      setZones(res.data || []);
    } catch (err) {
      console.error("Fetch shipping zones error:", err);
      alert("Failed to load shipping zones");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchZones();
  }, []);

  const handleZoneChange = (id, field, value) => {
    setZones((prev) =>
      prev.map((zone) =>
        zone.id === id ? { ...zone, [field]: value } : zone
      )
    );
  };

  const handleAdd = async (e) => {
    e.preventDefault();

    if (!newZone.district_name || !newZone.shipping_fee) {
      alert("Please enter district name and shipping fee");
      return;
    }

    try {
      await axios.post(
        "http://127.0.0.1:8000/api/admin/shipping-zones",
        newZone,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      setNewZone({ district_name: "", shipping_fee: "" });
      fetchZones();
    } catch (err) {
      console.error("Add zone error:", err);
      alert(err.response?.data?.message || "Failed to add shipping zone");
    }
  };

  const handleUpdate = async (zone) => {
    try {
      setSavingId(zone.id);

      await axios.put(
        `http://127.0.0.1:8000/api/admin/shipping-zones/${zone.id}`,
        {
          district_name: zone.district_name,
          shipping_fee: zone.shipping_fee,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      alert("Shipping zone updated");
      fetchZones();
    } catch (err) {
      console.error("Update zone error:", err);
      alert(err.response?.data?.message || "Failed to update shipping zone");
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this shipping zone?")) return;

    try {
      await axios.delete(
        `http://127.0.0.1:8000/api/admin/shipping-zones/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      fetchZones();
    } catch (err) {
      console.error("Delete zone error:", err);
      alert("Failed to delete shipping zone");
    }
  };

  if (loading) {
    return <div className="text-gray-500">Loading shipping zones...</div>;
  }

  return (
    <div>
      <div className="mb-8 flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-black text-[#62ff1f] flex items-center justify-center">
          <MapPin size={22} />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-black">Shipping Zones</h1>
          <p className="text-gray-500 text-sm">
            Control Sri Lanka district-wise delivery fees.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 mb-8">
        <h2 className="text-xl font-bold mb-4">Add New District</h2>

        <form onSubmit={handleAdd} className="grid md:grid-cols-[1fr_220px_auto] gap-4">
          <input
            type="text"
            placeholder="District name"
            value={newZone.district_name}
            onChange={(e) =>
              setNewZone({ ...newZone, district_name: e.target.value })
            }
            className="w-full border border-gray-200 rounded-2xl px-4 py-3 outline-none focus:border-[#62ff1f]"
          />

          <input
            type="number"
            placeholder="Shipping fee"
            value={newZone.shipping_fee}
            onChange={(e) =>
              setNewZone({ ...newZone, shipping_fee: e.target.value })
            }
            className="w-full border border-gray-200 rounded-2xl px-4 py-3 outline-none focus:border-[#62ff1f]"
          />

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-black text-white font-semibold hover:bg-[#62ff1f] hover:text-black transition"
          >
            <Plus size={18} />
            Add
          </button>
        </form>
      </div>

      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex justify-between items-center">
          <h2 className="text-xl font-bold">District Fees</h2>
          <span className="px-4 py-1 rounded-full bg-[#62ff1f]/15 text-[#329100] text-sm font-semibold">
            Total: {zones.length}
          </span>
        </div>

        {zones.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            No shipping zones added yet.
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {zones.map((zone) => (
              <div
                key={zone.id}
                className="grid md:grid-cols-[1fr_220px_auto_auto] gap-4 p-5 items-center"
              >
                <input
                  type="text"
                  value={zone.district_name}
                  onChange={(e) =>
                    handleZoneChange(zone.id, "district_name", e.target.value)
                  }
                  className="w-full border border-gray-200 rounded-2xl px-4 py-3 outline-none focus:border-[#62ff1f]"
                />

                <input
                  type="number"
                  value={zone.shipping_fee}
                  onChange={(e) =>
                    handleZoneChange(zone.id, "shipping_fee", e.target.value)
                  }
                  className="w-full border border-gray-200 rounded-2xl px-4 py-3 outline-none focus:border-[#62ff1f]"
                />

                <button
                  onClick={() => handleUpdate(zone)}
                  disabled={savingId === zone.id}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-black text-white font-semibold hover:bg-[#62ff1f] hover:text-black transition disabled:opacity-60"
                >
                  <Save size={16} />
                  {savingId === zone.id ? "Saving..." : "Save"}
                </button>

                <button
                  onClick={() => handleDelete(zone.id)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-red-50 text-red-600 font-semibold hover:bg-red-600 hover:text-white transition"
                >
                  <Trash2 size={16} />
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}