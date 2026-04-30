import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

export default function Addresses() {
  const [addresses, setAddresses] = useState([]);
  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    address_line: "",
    city: "",
    postal_code: "",
  });

  const token = localStorage.getItem("renoraToken");

  const fetchAddresses = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/addresses", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAddresses(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await axios.post(
        "http://127.0.0.1:8000/api/addresses",
        form,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success("Address added");
      setForm({
        full_name: "",
        phone: "",
        address_line: "",
        city: "",
        postal_code: "",
      });

      fetchAddresses();
    } catch (err) {
      toast.error("Error adding address");
    }
  };

  const deleteAddress = async (id) => {
    await axios.delete(`http://127.0.0.1:8000/api/addresses/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    toast.success("Deleted");
    fetchAddresses();
  };

  const setDefault = async (id) => {
    await axios.put(
      `http://127.0.0.1:8000/api/addresses/${id}/default`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );

    toast.success("Default updated");
    fetchAddresses();
  };

  return (
    <div className="pt-28 max-w-[900px] mx-auto px-4">
      <h1 className="text-3xl font-bold mb-6">My Addresses</h1>

      {/* FORM */}
      <form onSubmit={handleSubmit} className="space-y-3 mb-8">
        <input
          placeholder="Full Name"
          value={form.full_name}
          onChange={(e) =>
            setForm({ ...form, full_name: e.target.value })
          }
          className="w-full border p-3 rounded-lg"
          required
        />

        <input
          placeholder="Phone"
          value={form.phone}
          onChange={(e) =>
            setForm({ ...form, phone: e.target.value })
          }
          className="w-full border p-3 rounded-lg"
          required
        />

        <input
          placeholder="Address Line"
          value={form.address_line}
          onChange={(e) =>
            setForm({ ...form, address_line: e.target.value })
          }
          className="w-full border p-3 rounded-lg"
          required
        />

        <input
          placeholder="City"
          value={form.city}
          onChange={(e) =>
            setForm({ ...form, city: e.target.value })
          }
          className="w-full border p-3 rounded-lg"
          required
        />

        <input
          placeholder="Postal Code"
          value={form.postal_code}
          onChange={(e) =>
            setForm({ ...form, postal_code: e.target.value })
          }
          className="w-full border p-3 rounded-lg"
        />

        <button className="bg-black text-white px-6 py-2 rounded-full">
          Add Address
        </button>
      </form>

      {/* LIST */}
      <div className="space-y-4">
        {addresses.map((a) => (
          <div
            key={a.id}
            className="border p-4 rounded-lg flex justify-between items-start"
          >
            <div>
              <p className="font-semibold">{a.full_name}</p>
              <p>{a.phone}</p>
              <p>{a.address_line}</p>
              <p>{a.city}</p>

              {a.is_default && (
                <span className="text-green-600 text-sm">Default</span>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <button
                onClick={() => setDefault(a.id)}
                className="text-sm text-blue-500"
              >
                Set Default
              </button>

              <button
                onClick={() => deleteAddress(a.id)}
                className="text-sm text-red-500"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}