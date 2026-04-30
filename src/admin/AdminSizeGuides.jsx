import React, { useEffect, useState } from "react";
import axios from "axios";
import { Ruler, Plus, Save, Trash2 } from "lucide-react";

export default function AdminSizeGuides() {
  const token = localStorage.getItem("token");

  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newGroup, setNewGroup] = useState({
    name: "",
    fit_tips: "",
    highlight_text: "",
  });

  const [newRows, setNewRows] = useState({});

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/json",
  };

  const fetchGroups = async () => {
    try {
      const res = await axios.get(
        "http://127.0.0.1:8000/api/admin/size-guide-groups",
        { headers }
      );
      setGroups(res.data || []);
    } catch (err) {
      console.error(err);
      alert("Failed to load size guide groups");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const updateGroupField = (groupId, field, value) => {
    setGroups((prev) =>
      prev.map((group) =>
        group.id === groupId ? { ...group, [field]: value } : group
      )
    );
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();

    if (!newGroup.name.trim()) {
      alert("Enter guide name");
      return;
    }

    await axios.post(
      "http://127.0.0.1:8000/api/admin/size-guide-groups",
      newGroup,
      { headers }
    );

    setNewGroup({ name: "", fit_tips: "", highlight_text: "" });
    fetchGroups();
  };

  const handleUpdateGroup = async (group) => {
    try {
      await axios.put(
        `http://127.0.0.1:8000/api/admin/size-guide-groups/${group.id}`,
        {
          name: group.name,
          fit_tips: group.fit_tips,
          highlight_text: group.highlight_text,
          status: group.status ?? 1,
        },
        { headers }
      );

      alert("Guide updated successfully");
      fetchGroups();
    } catch (err) {
      console.error(err);
      alert("Failed to update guide");
    }
  };

  const handleDeleteGroup = async (groupId) => {
    if (!window.confirm("Delete this guide and all rows?")) return;

    await axios.delete(
      `http://127.0.0.1:8000/api/admin/size-guide-groups/${groupId}`,
      { headers }
    );

    fetchGroups();
  };

  const handleNewRowChange = (groupId, field, value) => {
    setNewRows((prev) => ({
      ...prev,
      [groupId]: {
        size: "",
        chest: "",
        length: "",
        ...(prev[groupId] || {}),
        [field]: value,
      },
    }));
  };

  const handleAddRow = async (groupId) => {
    const row = newRows[groupId];

    if (!row?.size || !row?.chest || !row?.length) {
      alert("Please enter Size, Chest and Length");
      return;
    }

    await axios.post(
      `http://127.0.0.1:8000/api/admin/size-guide-groups/${groupId}/rows`,
      row,
      { headers }
    );

    setNewRows((prev) => ({
      ...prev,
      [groupId]: { size: "", chest: "", length: "" },
    }));

    fetchGroups();
  };

  const handleRowChange = (groupId, rowId, field, value) => {
    setGroups((prev) =>
      prev.map((group) =>
        group.id === groupId
          ? {
              ...group,
              rows: group.rows.map((row) =>
                row.id === rowId ? { ...row, [field]: value } : row
              ),
            }
          : group
      )
    );
  };

  const handleUpdateRow = async (row) => {
    await axios.put(
      `http://127.0.0.1:8000/api/admin/size-guide-rows/${row.id}`,
      {
        size: row.size,
        chest: row.chest,
        length: row.length,
      },
      { headers }
    );

    alert("Size row updated");
    fetchGroups();
  };

  const handleDeleteRow = async (id) => {
    if (!window.confirm("Delete this size row?")) return;

    await axios.delete(
      `http://127.0.0.1:8000/api/admin/size-guide-rows/${id}`,
      { headers }
    );

    fetchGroups();
  };

  if (loading) {
    return <div className="text-gray-500">Loading size guides...</div>;
  }

  return (
    <div>
      <div className="mb-8 flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-black text-[#62ff1f] flex items-center justify-center">
          <Ruler size={22} />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-black">Size Guide</h1>
          <p className="text-gray-500 text-sm">
            Manage guide groups, fit tips, highlight text and size rows.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleCreateGroup}
        className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 mb-8 space-y-4"
      >
        <h2 className="text-xl font-bold">Create Size Guide Group</h2>

        <input
          placeholder="Guide name e.g. T-Shirt Guide"
          value={newGroup.name}
          onChange={(e) =>
            setNewGroup({ ...newGroup, name: e.target.value })
          }
          className="w-full border border-gray-200 rounded-2xl px-4 py-3 outline-none focus:border-[#62ff1f]"
        />

        <textarea
          placeholder="Fit tips"
          value={newGroup.fit_tips}
          onChange={(e) =>
            setNewGroup({ ...newGroup, fit_tips: e.target.value })
          }
          className="w-full border border-gray-200 rounded-2xl px-4 py-3 outline-none focus:border-[#62ff1f]"
          rows="3"
        />

        <textarea
          placeholder="Highlight text e.g. Prefer oversized? Go 1 size up."
          value={newGroup.highlight_text}
          onChange={(e) =>
            setNewGroup({ ...newGroup, highlight_text: e.target.value })
          }
          className="w-full border border-gray-200 rounded-2xl px-4 py-3 outline-none focus:border-[#62ff1f]"
          rows="2"
        />

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-black text-white font-semibold hover:bg-[#62ff1f] hover:text-black transition"
        >
          <Plus size={18} />
          Create Guide
        </button>
      </form>

      {groups.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-200 p-10 text-center text-gray-500">
          No size guide groups yet.
        </div>
      ) : (
        groups.map((group) => (
          <div
            key={group.id}
            className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 mb-8"
          >
            <input
              value={group.name || ""}
              onChange={(e) =>
                updateGroupField(group.id, "name", e.target.value)
              }
              className="w-full text-2xl font-bold mb-3 border border-gray-200 rounded-2xl px-4 py-3 outline-none focus:border-[#62ff1f]"
            />

            <textarea
              value={group.fit_tips || ""}
              onChange={(e) =>
                updateGroupField(group.id, "fit_tips", e.target.value)
              }
              placeholder="Fit tips"
              className="w-full border border-gray-200 rounded-2xl px-4 py-3 mb-3 outline-none focus:border-[#62ff1f]"
              rows="3"
            />

            <textarea
              value={group.highlight_text || ""}
              onChange={(e) =>
                updateGroupField(group.id, "highlight_text", e.target.value)
              }
              placeholder="Highlight text"
              className="w-full border border-gray-200 rounded-2xl px-4 py-3 mb-4 outline-none focus:border-[#62ff1f]"
              rows="2"
            />

            <div className="flex flex-wrap gap-3 mb-6">
              <button
                onClick={() => handleUpdateGroup(group)}
                type="button"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-green-600 text-white font-semibold hover:bg-green-700 transition"
              >
                <Save size={16} />
                Save Guide
              </button>

              <button
                onClick={() => handleDeleteGroup(group.id)}
                type="button"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-red-500 text-white font-semibold hover:bg-red-600 transition"
              >
                <Trash2 size={16} />
                Delete Guide
              </button>
            </div>

            <div className="grid md:grid-cols-[1fr_1fr_1fr_auto] gap-3 mb-6">
              <input
                placeholder="Size e.g. S"
                value={newRows[group.id]?.size || ""}
                onChange={(e) =>
                  handleNewRowChange(group.id, "size", e.target.value)
                }
                className="border border-gray-200 rounded-2xl px-4 py-3 outline-none focus:border-[#62ff1f]"
              />

              <input
                placeholder="Chest e.g. 38"
                value={newRows[group.id]?.chest || ""}
                onChange={(e) =>
                  handleNewRowChange(group.id, "chest", e.target.value)
                }
                className="border border-gray-200 rounded-2xl px-4 py-3 outline-none focus:border-[#62ff1f]"
              />

              <input
                placeholder="Length e.g. 26"
                value={newRows[group.id]?.length || ""}
                onChange={(e) =>
                  handleNewRowChange(group.id, "length", e.target.value)
                }
                className="border border-gray-200 rounded-2xl px-4 py-3 outline-none focus:border-[#62ff1f]"
              />

              <button
                onClick={() => handleAddRow(group.id)}
                type="button"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-black text-white font-semibold hover:bg-[#62ff1f] hover:text-black transition"
              >
                <Plus size={16} />
                Add Row
              </button>
            </div>

            {group.rows.length === 0 ? (
              <div className="text-sm text-gray-400">No rows added yet.</div>
            ) : (
              <div className="space-y-3">
                {group.rows.map((row) => (
                  <div
                    key={row.id}
                    className="grid md:grid-cols-[1fr_1fr_1fr_auto_auto] gap-3"
                  >
                    <input
                      value={row.size}
                      onChange={(e) =>
                        handleRowChange(
                          group.id,
                          row.id,
                          "size",
                          e.target.value
                        )
                      }
                      className="border border-gray-200 rounded-2xl px-4 py-3"
                    />

                    <input
                      value={row.chest}
                      onChange={(e) =>
                        handleRowChange(
                          group.id,
                          row.id,
                          "chest",
                          e.target.value
                        )
                      }
                      className="border border-gray-200 rounded-2xl px-4 py-3"
                    />

                    <input
                      value={row.length}
                      onChange={(e) =>
                        handleRowChange(
                          group.id,
                          row.id,
                          "length",
                          e.target.value
                        )
                      }
                      className="border border-gray-200 rounded-2xl px-4 py-3"
                    />

                    <button
                      onClick={() => handleUpdateRow(row)}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-green-500 text-white font-semibold"
                    >
                      <Save size={16} />
                      Save
                    </button>

                    <button
                      onClick={() => handleDeleteRow(row.id)}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-red-500 text-white font-semibold"
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}