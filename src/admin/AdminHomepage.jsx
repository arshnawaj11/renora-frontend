import React, { useEffect, useState } from "react";
import axios from "axios";

export default function AdminHomepage() {
  const [form, setForm] = useState({
    hero_title: "",
    hero_subtitle: "",
    hero_button_text: "",
    hero_button_link: "",

    drop_label: "",
    drop_title: "",
    drop_subtitle: "",

    genesis_title: "",
    genesis_subtitle: "",

    manifesto_title: "",
    manifesto_description: "",

    reviews_title: "",
    reviews_subtitle: "",

    bestsellers_title: "",
    bestsellers_subtitle: "",
    bestsellers_background_type: "none",
  });

  const [media, setMedia] = useState({
    hero_video: "",
    drop_video: "",
    manifesto_image: "",
    bestsellers_background_image: "",
    bestsellers_background_video: "",
  });

  const [files, setFiles] = useState({
    hero_video_file: null,
    drop_video_file: null,
    manifesto_image_file: null,
    bestsellers_background_image_file: null,
    bestsellers_background_video_file: null,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const getMediaUrl = (path) => {
    if (!path) return "";

    const cleanPath = String(path).replace(/\\/g, "/");

    if (cleanPath.startsWith("blob:")) {
      return cleanPath;
    }

    if (cleanPath.startsWith("http://") || cleanPath.startsWith("https://")) {
      return cleanPath;
    }

    if (cleanPath.startsWith("/storage")) {
      return `http://127.0.0.1:8000${cleanPath}`;
    }

    return `http://127.0.0.1:8000/storage/${cleanPath}`;
  };

  useEffect(() => {
    fetchHomepage();
  }, []);

  const fetchHomepage = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/homepage");
      const data = res.data;

      setForm({
        hero_title: data.hero_title || "",
        hero_subtitle: data.hero_subtitle || "",
        hero_button_text: data.hero_button_text || "",
        hero_button_link: data.hero_button_link || "",

        drop_label: data.drop_label || "",
        drop_title: data.drop_title || "",
        drop_subtitle: data.drop_subtitle || "",

        genesis_title: data.genesis_title || "",
        genesis_subtitle: data.genesis_subtitle || "",

        manifesto_title: data.manifesto_title || "",
        manifesto_description: data.manifesto_description || "",

        reviews_title: data.reviews_title || "",
        reviews_subtitle: data.reviews_subtitle || "",

        bestsellers_title: data.bestsellers_title || "",
        bestsellers_subtitle: data.bestsellers_subtitle || "",
        bestsellers_background_type: data.bestsellers_background_type || "none",
      });

      setMedia({
        hero_video: data.hero_video || "",
        drop_video: data.drop_video || "",
        manifesto_image: data.manifesto_image || "",
        bestsellers_background_image: data.bestsellers_background_image || "",
        bestsellers_background_video: data.bestsellers_background_video || "",
      });
    } catch (error) {
      console.error("Error fetching homepage settings:", error);
      alert("Failed to load homepage settings");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const { name, files: selectedFiles } = e.target;
    const file = selectedFiles[0];
    if (!file) return;

    setFiles((prev) => ({
      ...prev,
      [name]: file,
    }));

    const previewUrl = URL.createObjectURL(file);

    if (name === "hero_video_file") {
      setMedia((prev) => ({ ...prev, hero_video: previewUrl }));
    } else if (name === "drop_video_file") {
      setMedia((prev) => ({ ...prev, drop_video: previewUrl }));
    } else if (name === "manifesto_image_file") {
      setMedia((prev) => ({ ...prev, manifesto_image: previewUrl }));
    } else if (name === "bestsellers_background_image_file") {
      setMedia((prev) => ({
        ...prev,
        bestsellers_background_image: previewUrl,
      }));
    } else if (name === "bestsellers_background_video_file") {
      setMedia((prev) => ({
        ...prev,
        bestsellers_background_video: previewUrl,
      }));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      const token = localStorage.getItem("renoraToken");
      const formData = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        formData.append(key, value ?? "");
      });

      Object.entries(files).forEach(([key, value]) => {
        if (value) {
          formData.append(key, value);
        }
      });

      await axios.post(
        "http://127.0.0.1:8000/api/admin/homepage?_method=PUT",
        formData,
        {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      alert("Homepage updated successfully ✅");
      await fetchHomepage();

      setFiles({
        hero_video_file: null,
        drop_video_file: null,
        manifesto_image_file: null,
        bestsellers_background_image_file: null,
        bestsellers_background_video_file: null,
      });
    } catch (error) {
      console.error("Error updating homepage:", error);
      console.log(error.response?.data);
      alert("Failed to update homepage ❌");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-[#62ff1f] focus:border-[#62ff1f]";
  const textareaClass =
    "w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-[#62ff1f] focus:border-[#62ff1f] min-h-[120px]";
  const selectClass =
    "w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-[#62ff1f] focus:border-[#62ff1f] bg-white";

  if (loading) {
    return (
      <div className="p-6 text-lg font-semibold">
        Loading homepage settings...
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          Homepage CMS
        </h1>
        <p className="text-gray-500 mt-2">
          Control homepage titles, subtitles, images, and videos from one
          place.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        {/* HERO */}
        <div className="bg-white rounded-2xl shadow border border-gray-200 p-5 sm:p-6">
          <h2 className="text-xl font-bold mb-4">Hero Section</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2">
                Hero Title
              </label>
              <input
                type="text"
                name="hero_title"
                value={form.hero_title}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2">
                Hero Subtitle
              </label>
              <textarea
                name="hero_subtitle"
                value={form.hero_subtitle}
                onChange={handleChange}
                className={textareaClass}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Hero Video Upload
              </label>
              <input
                type="file"
                name="hero_video_file"
                accept="video/*"
                onChange={handleFileChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Hero Button Text
              </label>
              <input
                type="text"
                name="hero_button_text"
                value={form.hero_button_text}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Hero Button Link
              </label>
              <input
                type="text"
                name="hero_button_link"
                value={form.hero_button_link}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            {media.hero_video && (
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">
                  Hero Video Preview
                </label>
                <video controls className="w-full max-h-80 rounded-xl border">
                  <source
                    src={getMediaUrl(media.hero_video)}
                    type="video/mp4"
                  />
                </video>
              </div>
            )}
          </div>
        </div>

        {/* DROP */}
        <div className="bg-white rounded-2xl shadow border border-gray-200 p-5 sm:p-6">
          <h2 className="text-xl font-bold mb-4">Drop Section</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Drop Label
              </label>
              <input
                type="text"
                name="drop_label"
                value={form.drop_label}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Drop Title
              </label>
              <input
                type="text"
                name="drop_title"
                value={form.drop_title}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2">
                Drop Subtitle
              </label>
              <textarea
                name="drop_subtitle"
                value={form.drop_subtitle}
                onChange={handleChange}
                className={textareaClass}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2">
                Drop Video Upload
              </label>
              <input
                type="file"
                name="drop_video_file"
                accept="video/*"
                onChange={handleFileChange}
                className={inputClass}
              />
            </div>

            {media.drop_video && (
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">
                  Drop Video Preview
                </label>
                <video controls className="w-full max-h-80 rounded-xl border">
                  <source
                    src={getMediaUrl(media.drop_video)}
                    type="video/mp4"
                  />
                </video>
              </div>
            )}
          </div>
        </div>

        {/* GENESIS */}
        <div className="bg-white rounded-2xl shadow border border-gray-200 p-5 sm:p-6">
          <h2 className="text-xl font-bold mb-4">Genesis Room</h2>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Genesis Title
              </label>
              <input
                type="text"
                name="genesis_title"
                value={form.genesis_title}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Genesis Subtitle
              </label>
              <textarea
                name="genesis_subtitle"
                value={form.genesis_subtitle}
                onChange={handleChange}
                className={textareaClass}
              />
            </div>
          </div>
        </div>

        {/* MANIFESTO */}
        <div className="bg-white rounded-2xl shadow border border-gray-200 p-5 sm:p-6">
          <h2 className="text-xl font-bold mb-4">Manifesto Section</h2>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Manifesto Title
              </label>
              <input
                type="text"
                name="manifesto_title"
                value={form.manifesto_title}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Manifesto Description
              </label>
              <textarea
                name="manifesto_description"
                value={form.manifesto_description}
                onChange={handleChange}
                className={textareaClass}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Manifesto Image Upload
              </label>
              <input
                type="file"
                name="manifesto_image_file"
                accept="image/*"
                onChange={handleFileChange}
                className={inputClass}
              />
            </div>

            {media.manifesto_image && (
              <div>
                <label className="block text-sm font-medium mb-2">
                  Manifesto Image Preview
                </label>
                <img
                  src={getMediaUrl(media.manifesto_image)}
                  alt="Manifesto Preview"
                  className="w-64 rounded-xl border"
                />
              </div>
            )}
          </div>
        </div>

        {/* REVIEWS */}
        <div className="bg-white rounded-2xl shadow border border-gray-200 p-5 sm:p-6">
          <h2 className="text-xl font-bold mb-4">Reviews Section</h2>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Reviews Title
              </label>
              <input
                type="text"
                name="reviews_title"
                value={form.reviews_title}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Reviews Subtitle
              </label>
              <textarea
                name="reviews_subtitle"
                value={form.reviews_subtitle}
                onChange={handleChange}
                className={textareaClass}
              />
            </div>
          </div>
        </div>

        {/* BEST SELLERS */}
        <div className="bg-white rounded-2xl shadow border border-gray-200 p-5 sm:p-6">
          <h2 className="text-xl font-bold mb-4">Best Sellers Section</h2>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Best Sellers Title
              </label>
              <input
                type="text"
                name="bestsellers_title"
                value={form.bestsellers_title}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Best Sellers Subtitle
              </label>
              <textarea
                name="bestsellers_subtitle"
                value={form.bestsellers_subtitle}
                onChange={handleChange}
                className={textareaClass}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Background Type
              </label>
              <select
                name="bestsellers_background_type"
                value={form.bestsellers_background_type}
                onChange={handleChange}
                className={selectClass}
              >
                <option value="none">None</option>
                <option value="image">Image</option>
                <option value="video">Video</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Best Sellers Background Image Upload
              </label>
              <input
                type="file"
                name="bestsellers_background_image_file"
                accept="image/*"
                onChange={handleFileChange}
                className={inputClass}
              />
            </div>

            {media.bestsellers_background_image && (
              <div>
                <label className="block text-sm font-medium mb-2">
                  Best Sellers Background Image Preview
                </label>
                <img
                  src={getMediaUrl(media.bestsellers_background_image)}
                  alt="Best Sellers Background Preview"
                  className="w-full max-w-md rounded-xl border"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-2">
                Best Sellers Background Video Upload
              </label>
              <input
                type="file"
                name="bestsellers_background_video_file"
                accept="video/*"
                onChange={handleFileChange}
                className={inputClass}
              />
            </div>

            {media.bestsellers_background_video && (
              <div>
                <label className="block text-sm font-medium mb-2">
                  Best Sellers Video Preview
                </label>
                <video controls className="w-full max-h-80 rounded-xl border">
                  <source
                    src={getMediaUrl(media.bestsellers_background_video)}
                    type="video/mp4"
                  />
                </video>
              </div>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full sm:w-auto px-8 py-3 bg-[#62ff1f] text-black font-bold rounded-xl hover:bg-black hover:text-[#62ff1f] transition disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save Homepage Changes"}
        </button>
      </form>
    </div>
  );
}