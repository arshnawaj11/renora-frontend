import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";

export default function Home() {
  const navigate = useNavigate();
  const [nextDrop, setNextDrop] = useState(null);
  const [featuredReviews, setFeaturedReviews] = useState([]);
  const [homepage, setHomepage] = useState(null);
  const [bestsellers, setBestsellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [desktopSlideIndex, setDesktopSlideIndex] = useState(0);

  // ✅ JOIN THE DROP MODAL STATES
  const [isDropModalOpen, setIsDropModalOpen] = useState(false);
  const [selectedDropForJoin, setSelectedDropForJoin] = useState(null);
  const [joinForm, setJoinForm] = useState({
    name: "",
    email: "",
    phone: "",
  });
  const [joinLoading, setJoinLoading] = useState(false);
  const [joinSuccess, setJoinSuccess] = useState("");
  const [joinError, setJoinError] = useState("");
  const [joinedSuccess, setJoinedSuccess] = useState(false);

  const formatDate = (date) => {
    if (!date) return "Date not available";
    return new Date(date).toLocaleDateString("en-LK", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getDropStatus = (date) => {
    if (!date) return "UNKNOWN";

    const today = new Date();
    const launch = new Date(date);

    today.setHours(0, 0, 0, 0);
    launch.setHours(0, 0, 0, 0);

    if (launch > today) return "UPCOMING";
    if (launch.getTime() === today.getTime()) return "LIVE";
    return "ENDED";
  };

  const pickBestDrop = (drops) => {
    if (!drops || drops.length === 0) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const validDrops = drops.filter((drop) => drop.launch_date);

    const upcomingDrops = validDrops
      .filter((drop) => {
        const launch = new Date(drop.launch_date);
        launch.setHours(0, 0, 0, 0);
        return launch > today;
      })
      .sort((a, b) => new Date(a.launch_date) - new Date(b.launch_date));

    if (upcomingDrops.length > 0) return upcomingDrops[0];

    const liveDrop = validDrops.find((drop) => {
      const launch = new Date(drop.launch_date);
      launch.setHours(0, 0, 0, 0);
      return launch.getTime() === today.getTime();
    });

    if (liveDrop) return liveDrop;

    const endedDrops = validDrops
      .filter((drop) => {
        const launch = new Date(drop.launch_date);
        launch.setHours(0, 0, 0, 0);
        return launch < today;
      })
      .sort((a, b) => new Date(b.launch_date) - new Date(a.launch_date));

    if (endedDrops.length > 0) return endedDrops[0];

    return drops[0];
  };

  const getMediaUrl = (path) => {
    if (!path) return "";

    const cleanPath = String(path).replace(/\\/g, "/");

    if (cleanPath.startsWith("http://") || cleanPath.startsWith("https://")) {
      return cleanPath;
    }

    if (cleanPath.startsWith("/storage")) {
      return `http://127.0.0.1:8000${cleanPath}`;
    }

    return `http://127.0.0.1:8000/storage/${cleanPath}`;
  };

  useEffect(() => {
    const fetchHomepageData = async () => {
      try {
        const [dropsRes, reviewsRes, homepageRes, bestsellerRes] =
          await Promise.all([
            axios.get("http://127.0.0.1:8000/api/drops"),
            axios.get("http://127.0.0.1:8000/api/reviews/featured/homepage"),
            axios.get("http://127.0.0.1:8000/api/homepage"),
            axios.get("http://127.0.0.1:8000/api/bestsellers"),
          ]);

        setNextDrop(pickBestDrop(dropsRes.data));
        setFeaturedReviews(reviewsRes.data || []);
        setHomepage(homepageRes.data);
        setBestsellers(bestsellerRes.data || []);
      } catch (err) {
        console.error("Error fetching homepage data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchHomepageData();
  }, []);

  useEffect(() => {
    if (bestsellers.length <= 3) return;

    const interval = setInterval(() => {
      setDesktopSlideIndex((prev) =>
        prev + 3 >= bestsellers.length ? 0 : prev + 1
      );
    }, 3500);

    return () => clearInterval(interval);
  }, [bestsellers]);

  const getDesktopVisibleCards = () => {
    if (bestsellers.length <= 3) return bestsellers;

    return bestsellers
      .slice(desktopSlideIndex, desktopSlideIndex + 3)
      .concat(
        bestsellers.slice(
          0,
          Math.max(0, desktopSlideIndex + 3 - bestsellers.length)
        )
      );
  };

  // ✅ OPEN JOIN DROP MODAL
  const openJoinDropModal = (drop = null) => {
    setSelectedDropForJoin(drop);
    setJoinForm({
      name: "",
      email: "",
      phone: "",
    });
    setJoinSuccess("");
    setJoinError("");
    setJoinedSuccess(false);
    setIsDropModalOpen(true);
  };

  // ✅ CLOSE JOIN DROP MODAL
  const closeJoinDropModal = () => {
    if (joinLoading) return;
    setIsDropModalOpen(false);
    setSelectedDropForJoin(null);
    setJoinForm({
      name: "",
      email: "",
      phone: "",
    });
    setJoinSuccess("");
    setJoinError("");
    setJoinedSuccess(false);
  };

  // ✅ HANDLE FORM INPUT CHANGE
  const handleJoinInputChange = (e) => {
    const { name, value } = e.target;
    setJoinForm((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (joinError) setJoinError("");
  };

  // ✅ SUBMIT JOIN DROP FORM
  const handleJoinDropSubmit = async (e) => {
    e.preventDefault();
    setJoinLoading(true);
    setJoinSuccess("");
    setJoinError("");
    setJoinedSuccess(false);

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/api/drop-subscribers",
        {
          drop_id: selectedDropForJoin?.id || null,
          name: joinForm.name,
          email: joinForm.email,
          phone: joinForm.phone,
        }
      );

      setJoinSuccess(response.data.message || "Successfully joined the drop!");
      setJoinedSuccess(true);
      setJoinForm({
        name: "",
        email: "",
        phone: "",
      });

      setTimeout(() => {
        setIsDropModalOpen(false);
        setSelectedDropForJoin(null);
        setJoinSuccess("");
        setJoinedSuccess(false);
      }, 1800);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.errors?.email?.[0] ||
        err.response?.data?.errors?.name?.[0] ||
        err.response?.data?.errors?.phone?.[0] ||
        "Something went wrong. Please try again.";

      setJoinError(message);
      setJoinedSuccess(false);
    } finally {
      setJoinLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white text-black text-lg font-semibold">
        Loading homepage...
      </div>
    );
  }

  return (
    <div className="bg-white text-gray-900 min-h-screen">
      {/* HERO SECTION */}
      <section className="relative w-full h-[82vh] sm:h-[100vh] flex justify-center items-center text-center overflow-hidden -mt-20">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute w-full h-full object-cover"
        >
          <source
            src={getMediaUrl(homepage?.hero_video) || "/videos/hero.mp4"}
            type="video/mp4"
          />
        </video>

        <div className="absolute inset-0 bg-black/28"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/10 to-black/40"></div>

        <div className="relative z-10 flex flex-col justify-center items-center text-center px-4 max-w-4xl">
          {homepage?.hero_subtitle && (
            <motion.p
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-xs sm:text-sm uppercase tracking-[0.25em] text-white/75 mb-4"
            >
              {homepage.hero_subtitle}
            </motion.p>
          )}

          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, ease: "easeOut" }}
            className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white leading-tight drop-shadow-[0_10px_30px_rgba(0,0,0,0.5)]"
          >
            Minimal Streetwear,
            <br />
            <span className="text-[#62ff1f]">Maximum Identity</span>
          </motion.h1>

          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate(homepage?.hero_button_link || "/shop")}
            className="mt-8 px-8 py-3 bg-[#62ff1f] text-black font-semibold rounded-full shadow-[0_0_25px_rgba(98,255,31,0.45)] hover:bg-black hover:text-[#62ff1f] border border-[#62ff1f] transition duration-300"
          >
            {homepage?.hero_button_text || "Shop Now"}
          </motion.button>
        </div>
      </section>

      {/* DROP SECTION */}
      <section className="relative w-full bg-white flex flex-col md:flex-row items-center justify-center gap-10 md:gap-14 overflow-hidden px-4 sm:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, x: -70 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9 }}
          viewport={{ once: false, amount: 0.2 }}
          className="relative w-full md:w-[58%] h-[45vh] sm:h-[55vh] md:h-[72vh] overflow-hidden rounded-3xl shadow-2xl bg-gray-200"
        >
          {homepage?.drop_video ? (
            <video
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover rounded-3xl"
            >
              <source
                src={getMediaUrl(homepage?.drop_video)}
                type="video/mp4"
              />
            </video>
          ) : (
            <div className="w-full h-full bg-gray-200 rounded-3xl"></div>
          )}
          <div className="absolute inset-0 bg-black/18"></div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 70 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9 }}
          viewport={{ once: false, amount: 0.2 }}
          className="w-full md:w-[42%] flex flex-col justify-center items-center text-center"
        >
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            viewport={{ once: false, amount: 0.2 }}
            className="max-w-lg"
          >
            <p className="text-sm uppercase tracking-[0.22em] text-gray-500 mb-3">
              {homepage?.drop_label || "Featured Renora Drop"}
            </p>

            <h2 className="text-4xl sm:text-5xl font-extrabold leading-[1.05] mb-4">
              <span className="text-[#62ff1f] block">Exclusive</span>
              <span className="text-black block">Next Drop</span>
            </h2>

            <p className="text-gray-500 text-sm sm:text-base mb-5 max-w-md mx-auto leading-relaxed">
              Limited release. Early access starts here. Join the list and stay ready for launch.
            </p>

            {nextDrop ? (
              <>
                <span
                  className={`px-4 py-1 text-xs font-bold rounded-full mb-5 inline-block ${
                    getDropStatus(nextDrop.launch_date) === "UPCOMING"
                      ? "bg-yellow-100 text-yellow-700"
                      : getDropStatus(nextDrop.launch_date) === "LIVE"
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-200 text-gray-700"
                  }`}
                >
                  {getDropStatus(nextDrop.launch_date)} DROP
                </span>

                <div className="bg-white rounded-3xl border border-gray-200 shadow-lg p-6 max-w-sm mx-auto mb-6">
                  {nextDrop?.launch_date &&
                  getDropStatus(nextDrop.launch_date) !== "ENDED" ? (
                    <>
                      <DropCountdown targetDate={`${nextDrop.launch_date}T00:00:00+05:30`} />

                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => openJoinDropModal(nextDrop)}
                        className="mt-5 px-8 py-3 bg-[#62ff1f] text-black font-bold rounded-full hover:bg-black hover:text-[#62ff1f] transition-all duration-300"
                      >
                        Join The Drop
                      </motion.button>
                    </>
                  ) : (
                    <>
                      <p className="text-sm uppercase tracking-[0.18em] text-gray-500 mb-2">
                        Most Recent Drop
                      </p>

                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => openJoinDropModal(nextDrop)}
                        className="mt-4 px-8 py-3 bg-[#62ff1f] text-black font-bold rounded-full hover:bg-black hover:text-[#62ff1f] transition-all duration-300"
                      >
                        Join The Drop
                      </motion.button>
                    </>
                  )}
                </div>

                <h3 className="font-bold text-black mt-2 text-3xl sm:text-4xl">
                  {nextDrop.name}
                </h3>

                <p className="text-gray-600 text-sm mt-2">
                  {formatDate(nextDrop.launch_date)}
                </p>

                {homepage?.drop_subtitle && (
                  <p className="text-gray-500 mt-4 max-w-md mx-auto leading-relaxed">
                    {homepage.drop_subtitle}
                  </p>
                )}

                {nextDrop?.description && (
                  <p className="text-gray-500 mt-3 max-w-md mx-auto leading-relaxed">
                    {nextDrop.description}
                  </p>
                )}
              </>
            ) : (
              <div className="bg-white border border-gray-200 rounded-3xl px-6 py-8 shadow-lg max-w-md mx-auto">
                <p className="text-sm uppercase tracking-wider text-gray-500 mb-3">
                  No Active Drops Yet
                </p>

                <h3 className="text-2xl font-bold text-black mb-2">
                  New Collection Coming Soon
                </h3>

                <p className="text-gray-600 max-w-md mx-auto">
                  Renora is preparing the next statement piece. Join the waiting list and stay ready.
                </p>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => openJoinDropModal(null)}
                  className="mt-6 px-8 py-3 bg-[#62ff1f] text-black font-bold rounded-full hover:bg-black hover:text-[#62ff1f] transition-all duration-300"
                >
                  Join The Drop
                </motion.button>
              </div>
            )}
          </motion.div>
        </motion.div>
      </section>

      {/* GENESIS ROOM */}
      <Section3Gallery
        title={homepage?.genesis_title}
        subtitle={homepage?.genesis_subtitle}
      />

      {/* MANIFESTO */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.9 }}
        viewport={{ once: false, amount: 0.2 }}
        className="relative w-full py-16 sm:py-20 lg:py-24 px-4 sm:px-8 lg:px-12 overflow-hidden bg-gradient-to-br from-[#050505] via-[#0d0d0d] to-[#151515] text-white"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(98,255,31,0.08)_0%,transparent_55%)]"></div>
        <div className="absolute right-[10%] top-1/2 -translate-y-1/2 w-[220px] sm:w-[280px] lg:w-[320px] h-[220px] sm:h-[280px] lg:h-[320px] bg-[#62ff1f]/15 blur-3xl rounded-full"></div>

        <div className="relative z-10 max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-10 lg:gap-14">
          <motion.div
            initial={{ opacity: 0, x: -60 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.85 }}
            viewport={{ once: false, amount: 0.2 }}
            className="w-full lg:w-1/2 text-center lg:text-left"
          >
            <p className="text-[11px] sm:text-xs uppercase tracking-[0.24em] text-[#62ff1f]/80 mb-3">
              The Renora Code
            </p>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-5 text-white leading-tight">
              {homepage?.manifesto_title || "Our Manifesto"}
            </h2>

            <p className="text-gray-300 text-sm sm:text-base lg:text-lg leading-relaxed mb-7 max-w-xl mx-auto lg:mx-0">
              {homepage?.manifesto_description ||
                "Renora is more than streetwear — it’s a movement."}
            </p>

            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => navigate("/about")}
              className="px-6 sm:px-8 py-3 bg-[#62ff1f] text-black font-semibold rounded-full hover:bg-white hover:text-black transition duration-300 shadow-[0_0_18px_rgba(98,255,31,0.22)] text-sm sm:text-base"
            >
              Learn More
            </motion.button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 60 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.85 }}
            viewport={{ once: false, amount: 0.2 }}
            className="w-full lg:w-1/2 flex justify-center items-center relative"
          >
            <div className="absolute w-56 sm:w-72 lg:w-80 h-56 sm:h-72 lg:h-80 bg-[#62ff1f]/12 rounded-full blur-3xl"></div>

            <motion.img
              src={getMediaUrl(homepage?.manifesto_image) || "/img/tshirt41.png"}
              alt="Renora Design"
              className="w-44 sm:w-56 md:w-64 lg:w-72 object-contain z-10 relative drop-shadow-[0_18px_35px_rgba(0,0,0,0.4)]"
              whileHover={{ scale: 1.05, rotate: 1 }}
              transition={{ duration: 0.35 }}
            />
          </motion.div>
        </div>
      </motion.section>

      {/* REVIEWS */}
      <ReviewsSection featuredReviews={featuredReviews} homepage={homepage} />

      {/* ✅ JOIN THE DROP MODAL */}
      <AnimatePresence>
        {isDropModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeJoinDropModal}
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/75 backdrop-blur-md px-4 py-6"
          >
            <motion.div
              initial={{ opacity: 0, y: 35, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 25, scale: 0.92 }}
              transition={{ duration: 0.28, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[390px] overflow-hidden rounded-[26px] border border-white/10 bg-[#080808] text-white shadow-[0_30px_90px_rgba(0,0,0,0.65)]"
            >
              <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#62ff1f] via-[#62ff1f]/60 to-transparent"></div>
              <div className="absolute -top-24 -right-24 w-52 h-52 rounded-full bg-[#62ff1f]/20 blur-3xl"></div>
              <div className="absolute -bottom-24 -left-24 w-52 h-52 rounded-full bg-[#62ff1f]/10 blur-3xl"></div>

              <button
                type="button"
                onClick={closeJoinDropModal}
                disabled={joinLoading}
                className="absolute top-4 right-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/10 text-white hover:bg-[#62ff1f] hover:text-black disabled:opacity-50 transition duration-300"
                aria-label="Close join drop modal"
              >
                ×
              </button>

              <div className="relative z-10 p-5 sm:p-6">
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.05 }}
                >
                  <p className="mb-3 text-[10px] uppercase tracking-[0.28em] text-[#62ff1f]">
                    Early Access
                  </p>

                  <h2 className="mb-2 text-2xl sm:text-3xl font-extrabold text-white">
                    Join The Drop
                  </h2>

                  <p className="mb-5 text-sm leading-relaxed text-white/55">
                    {selectedDropForJoin?.name
                      ? `Get notified for ${selectedDropForJoin.name}.`
                      : "Join the Renora waiting list and stay ready for the next release."}
                  </p>
                </motion.div>

                <AnimatePresence mode="wait">
                  {joinSuccess && (
                    <motion.div
                      key="success"
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="mb-4 rounded-2xl border border-[#62ff1f]/25 bg-[#62ff1f]/10 px-4 py-3 text-sm text-[#b8ff9d]"
                    >
                      {joinSuccess}
                    </motion.div>
                  )}

                  {joinError && (
                    <motion.div
                      key="error"
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="mb-4 rounded-2xl border border-red-400/25 bg-red-500/10 px-4 py-3 text-sm text-red-200"
                    >
                      {joinError}
                    </motion.div>
                  )}
                </AnimatePresence>

                <form onSubmit={handleJoinDropSubmit} className="space-y-3.5">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-white/65">
                      Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={joinForm.name}
                      onChange={handleJoinInputChange}
                      required
                      disabled={joinLoading || joinedSuccess}
                      placeholder="Enter your name"
                      className="w-full rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 text-sm text-white outline-none placeholder:text-white/30 focus:border-[#62ff1f]/60 focus:ring-2 focus:ring-[#62ff1f]/15 disabled:opacity-60 transition"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-white/65">
                      Email
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={joinForm.email}
                      onChange={handleJoinInputChange}
                      required
                      disabled={joinLoading || joinedSuccess}
                      placeholder="Enter your email"
                      className="w-full rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 text-sm text-white outline-none placeholder:text-white/30 focus:border-[#62ff1f]/60 focus:ring-2 focus:ring-[#62ff1f]/15 disabled:opacity-60 transition"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-white/65">
                      Phone
                    </label>
                    <input
                      type="text"
                      name="phone"
                      value={joinForm.phone}
                      onChange={handleJoinInputChange}
                      disabled={joinLoading || joinedSuccess}
                      placeholder="Enter your phone number"
                      className="w-full rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 text-sm text-white outline-none placeholder:text-white/30 focus:border-[#62ff1f]/60 focus:ring-2 focus:ring-[#62ff1f]/15 disabled:opacity-60 transition"
                    />
                  </div>

                  <motion.button
                    type="submit"
                    whileHover={{ scale: joinLoading || joinedSuccess ? 1 : 1.03 }}
                    whileTap={{ scale: joinLoading || joinedSuccess ? 1 : 0.97 }}
                    disabled={joinLoading || joinedSuccess}
                    className="mt-3 w-full rounded-full bg-[#62ff1f] py-3.5 font-extrabold text-black shadow-[0_0_24px_rgba(98,255,31,0.22)] hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:opacity-70 transition duration-300"
                  >
                    {joinedSuccess ? "Joined ✓" : joinLoading ? "Submitting..." : "Submit"}
                  </motion.button>
                </form>

                <p className="mt-4 text-center text-[11px] text-white/35">
                  No spam. Only Renora drop updates.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* BEST SELLERS */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 1 }}
        viewport={{ once: false, amount: 0.2 }}
        className="relative py-16 sm:py-24 overflow-hidden text-white"
      >
        <div className="absolute inset-0 bg-black"></div>

        {homepage?.bestsellers_background_type === "image" &&
          homepage?.bestsellers_background_image && (
            <img
              src={getMediaUrl(homepage.bestsellers_background_image)}
              className="absolute inset-0 w-full h-full object-cover"
              alt="Best Sellers Background"
            />
          )}

        {homepage?.bestsellers_background_type === "video" &&
          homepage?.bestsellers_background_video && (
            <video
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 w-full h-full object-cover"
            >
              <source
                src={getMediaUrl(homepage.bestsellers_background_video)}
                type="video/mp4"
              />
            </video>
          )}

        <div className="absolute inset-0 bg-black/58"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(98,255,31,0.10)_0%,transparent_65%)]"></div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 35 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: false, amount: 0.2 }}
            className="text-center mb-8 sm:mb-12"
          >
            <p className="text-xs sm:text-sm uppercase tracking-[0.28em] text-white/70 mb-3">
              Renora Select
            </p>

            <h2 className="text-3xl sm:text-5xl font-extrabold mb-3">
              {homepage?.bestsellers_title || "BEST SELLERS"}
            </h2>

            <p className="text-gray-200 max-w-xl mx-auto px-2 text-sm sm:text-base">
              {homepage?.bestsellers_subtitle || "Curated standout pieces."}
            </p>
          </motion.div>

          {bestsellers.length === 0 ? (
            <div className="text-center text-white/80">
              No best seller cards available.
            </div>
          ) : (
            <>
              <motion.div
                initial="hidden"
                whileInView="show"
                viewport={{ once: false, amount: 0.2 }}
                variants={{
                  hidden: {},
                  show: { transition: { staggerChildren: 0.1 } },
                }}
                className="hidden lg:grid grid-cols-3 gap-6"
              >
                {getDesktopVisibleCards().map((item, index) => {
                  const image = item.card_image
                    ? getMediaUrl(item.card_image)
                    : "/img/tshirt1.jpg";

                  const hover = item.hover_image
                    ? getMediaUrl(item.hover_image)
                    : null;

                  const title = item.title || item.product?.name || "Untitled";

                  return (
                    <motion.div
                      key={`${item.id}-${index}`}
                      variants={{
                        hidden: { opacity: 0, y: 40 },
                        show: { opacity: 1, y: 0 },
                      }}
                      transition={{ duration: 0.6 }}
                      whileHover={{ y: -8 }}
                      onClick={() => {
                        if (item.product_id) navigate(`/product/${item.product_id}`);
                      }}
                      className="group relative rounded-[30px] overflow-hidden cursor-pointer border border-white/15 bg-white/10 backdrop-blur-xl shadow-[0_0_35px_rgba(0,0,0,0.45)]"
                    >
                      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition duration-500 bg-[#62ff1f]/10 blur-2xl"></div>

                      <div className="relative h-[500px] overflow-hidden">
                        <img
                          src={image}
                          alt={title}
                          className={`absolute inset-0 w-full h-full object-cover transition duration-700 ${
                            hover
                              ? "group-hover:opacity-0 group-hover:scale-110"
                              : "group-hover:scale-110"
                          }`}
                        />

                        {hover && (
                          <img
                            src={hover}
                            alt={`${title} hover`}
                            className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 group-hover:scale-110 transition duration-700"
                          />
                        )}

                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent"></div>
                        <div className="absolute inset-0 rounded-[30px] border border-transparent group-hover:border-[#62ff1f]/60 transition duration-500"></div>

                        <div className="absolute bottom-0 left-0 right-0 p-6">
                          <div className="inline-block px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs uppercase tracking-[0.2em] text-white/80 mb-3">
                            Renora Select
                          </div>
                          <h3 className="text-2xl font-bold leading-tight mb-2">
                            {title}
                          </h3>
                          <p className="text-white/75 text-sm">View Product</p>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>

              <motion.div
                initial="hidden"
                whileInView="show"
                viewport={{ once: false, amount: 0.2 }}
                variants={{
                  hidden: {},
                  show: { transition: { staggerChildren: 0.08 } },
                }}
                className="lg:hidden flex gap-4 sm:gap-6 overflow-x-auto snap-x snap-mandatory pb-4 scrollbar-hide"
              >
                {bestsellers.map((item, index) => {
                  const image = item.card_image
                    ? getMediaUrl(item.card_image)
                    : "/img/tshirt1.jpg";

                  const hover = item.hover_image
                    ? getMediaUrl(item.hover_image)
                    : null;

                  const title = item.title || item.product?.name || "Untitled";

                  return (
                    <motion.div
                      key={item.id}
                      variants={{
                        hidden: { opacity: 0, y: 35 },
                        show: { opacity: 1, y: 0 },
                      }}
                      transition={{ duration: 0.55, delay: index * 0.04 }}
                      whileHover={{ y: -5 }}
                      onClick={() => {
                        if (item.product_id) navigate(`/product/${item.product_id}`);
                      }}
                      className="w-[82vw] max-w-[300px] sm:w-[360px] sm:max-w-[360px] flex-shrink-0 snap-center group relative rounded-[28px] overflow-hidden cursor-pointer border border-white/15 bg-white/10 backdrop-blur-xl shadow-[0_0_30px_rgba(0,0,0,0.45)]"
                    >
                      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition duration-500 bg-[#62ff1f]/10 blur-2xl"></div>

                      <div className="relative h-[390px] sm:h-[460px] overflow-hidden">
                        <img
                          src={image}
                          alt={title}
                          className={`absolute inset-0 w-full h-full object-cover transition duration-700 ${
                            hover
                              ? "group-hover:opacity-0 group-hover:scale-110"
                              : "group-hover:scale-110"
                          }`}
                        />

                        {hover && (
                          <img
                            src={hover}
                            alt={`${title} hover`}
                            className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 group-hover:scale-110 transition duration-700"
                          />
                        )}

                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent"></div>
                        <div className="absolute inset-0 rounded-[28px] border border-transparent group-hover:border-[#62ff1f]/60 transition duration-500"></div>

                        <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6">
                          <div className="inline-block px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[11px] uppercase tracking-[0.2em] text-white/80 mb-3">
                            Renora Select
                          </div>
                          <h3 className="text-xl sm:text-2xl font-bold leading-tight mb-1">
                            {title}
                          </h3>
                          <p className="text-white/75 text-sm">View Product</p>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            </>
          )}
        </div>
      </motion.section>
    </div>
  );
}

function Section3Gallery({ title, subtitle }) {
  const navigate = useNavigate();
  const [drops, setDrops] = useState([]);
  const [selectedDrop, setSelectedDrop] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);

  const getMediaUrl = (path) => {
    if (!path) return "";

    const cleanPath = String(path).replace(/\\/g, "/");

    if (cleanPath.startsWith("http://") || cleanPath.startsWith("https://")) {
      return cleanPath;
    }

    if (cleanPath.startsWith("/storage")) {
      return `http://127.0.0.1:8000${cleanPath}`;
    }

    return `http://127.0.0.1:8000/storage/${cleanPath}`;
  };

  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/api/genesis")
      .then((res) => {
        const items = res.data || [];
        setDrops(items);
        if (items.length > 0) {
          setSelectedDrop(items[0]);
          setSelectedImage(items[0].main_image);
        }
      })
      .catch((err) => {
        console.error("Error fetching genesis items:", err);
      });
  }, []);

  function openDrop(drop) {
    setSelectedDrop(drop);
    setSelectedImage(drop.main_image);
  }

  if (!drops.length || !selectedDrop) {
    return (
      <section className="relative w-full py-12 sm:py-14 px-4 sm:px-6 lg:px-8 overflow-hidden bg-gradient-to-br from-white via-[#fafcf8] to-[#eef9e8]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(98,255,31,0.08)_0%,transparent_42%)]"></div>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[700px] blur-3xl opacity-35 bg-[radial-gradient(circle,rgba(98,255,31,0.14)_0%,transparent_60%)]"></div>

        <div className="relative z-10 max-w-6xl mx-auto text-center">
          <motion.h2
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: false, amount: 0.2 }}
            className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#62ff1f] mb-3"
          >
            {title || "The Genesis Room"}
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: false, amount: 0.2 }}
            className="text-gray-600 mb-8 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed"
          >
            {subtitle ||
              "Step inside the future of minimal streetwear — explore our premium drops below."}
          </motion.p>

          <p className="text-gray-500">No Genesis items available yet.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="relative w-full py-12 sm:py-14 px-4 sm:px-6 lg:px-8 overflow-hidden bg-gradient-to-br from-white via-[#fafcf8] to-[#eef9e8]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(98,255,31,0.08)_0%,transparent_42%)]"></div>
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[700px] blur-3xl opacity-35 bg-[radial-gradient(circle,rgba(98,255,31,0.14)_0%,transparent_60%)]"></div>

      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="text-center mb-8 sm:mb-10">
          <motion.h2
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: false, amount: 0.2 }}
            className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#62ff1f] mb-3"
          >
            {title || "The Genesis Room"}
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: false, amount: 0.2 }}
            className="text-gray-600 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed"
          >
            {subtitle ||
              "Step inside the future of minimal streetwear — explore our premium drops below."}
          </motion.p>
        </div>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: false, amount: 0.2 }}
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.1 } },
          }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-8"
        >
          {drops.map((drop) => (
            <motion.button
              key={drop.id}
              onClick={() => openDrop(drop)}
              variants={{
                hidden: { opacity: 0, y: 30 },
                show: { opacity: 1, y: 0 },
              }}
              transition={{ duration: 0.6 }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className={`group relative overflow-hidden rounded-2xl border bg-white/80 backdrop-blur-md transition-all duration-300 ${
                selectedDrop.id === drop.id
                  ? "border-[#62ff1f] shadow-[0_0_18px_rgba(98,255,31,0.26)] scale-[1.02]"
                  : "border-gray-200 shadow-md hover:shadow-[0_0_12px_rgba(98,255,31,0.14)]"
              }`}
            >
              <div className="relative h-32 sm:h-40 lg:h-36 overflow-hidden">
                <img
                  src={getMediaUrl(drop.preview_image || drop.main_image)}
                  alt={drop.title}
                  className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent"></div>
              </div>

              <div className="absolute bottom-2 left-2">
                <span className="bg-white/95 text-gray-900 text-[11px] sm:text-sm font-semibold px-3 py-1 rounded-full shadow-md">
                  {drop.label || "Drop"}
                </span>
              </div>
            </motion.button>
          ))}
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_0.95fr] gap-6 lg:gap-8 items-center">
          <motion.div
            key={selectedDrop.id + "-image"}
            initial={{ opacity: 0, x: -60 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: false, amount: 0.2 }}
          >
            <div className="rounded-3xl overflow-hidden border border-[#dff7d5] bg-white/70 backdrop-blur-md shadow-[0_10px_30px_rgba(0,0,0,0.10),0_0_20px_rgba(98,255,31,0.10)]">
              <AnimatePresence mode="wait">
                <motion.img
                  key={selectedImage}
                  src={getMediaUrl(selectedImage)}
                  alt={selectedDrop.title}
                  initial={{ opacity: 0.5, scale: 1.02 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.4, scale: 1.01 }}
                  transition={{ duration: 0.35 }}
                  className="w-full h-[260px] sm:h-[340px] lg:h-[380px] object-cover"
                />
              </AnimatePresence>
            </div>
          </motion.div>

          <motion.div
            key={selectedDrop.id + "-content"}
            initial={{ opacity: 0, x: 60 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: false, amount: 0.2 }}
            className="w-full"
          >
            <p className="text-xs uppercase tracking-[0.24em] text-[#62ff1f] mb-2">
              Renora Select
            </p>

            <div className="w-14 h-[2px] bg-[#62ff1f]/60 mb-4"></div>

            {selectedDrop.label && (
              <motion.span
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                viewport={{ once: false, amount: 0.2 }}
                className="inline-block mb-3 px-3 py-1 rounded-full bg-[#62ff1f]/15 text-[#2f7d12] text-xs sm:text-sm font-semibold shadow-sm"
              >
                {selectedDrop.label}
              </motion.span>
            )}

            <motion.h3
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.05 }}
              viewport={{ once: false, amount: 0.2 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4 text-gray-900 leading-tight"
            >
              {selectedDrop.title}
            </motion.h3>

            <motion.p
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              viewport={{ once: false, amount: 0.2 }}
              className="text-gray-600 mb-6 leading-relaxed text-sm sm:text-base max-w-xl"
            >
              {selectedDrop.description ||
                "Discover Renora’s signature drop — designed for minimalists who crave futuristic luxury."}
            </motion.p>

            {selectedDrop.button_1_text && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.15 }}
                viewport={{ once: false, amount: 0.2 }}
                className="mb-6"
              >
                <motion.button
                  onClick={() => navigate(selectedDrop.button_1_link || "/shop")}
                  whileHover={{ scale: 1.04, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  className="px-6 sm:px-8 py-3 bg-[#62ff1f] text-black font-bold rounded-full shadow-[0_0_16px_rgba(98,255,31,0.20)] hover:bg-black hover:text-[#62ff1f] transition-all duration-300 text-sm sm:text-base"
                >
                  {selectedDrop.button_1_text}
                </motion.button>
              </motion.div>
            )}

            {[selectedDrop.feature_1, selectedDrop.feature_2, selectedDrop.feature_3]
              .filter(Boolean).length > 0 && (
              <motion.ul
                initial="hidden"
                whileInView="show"
                viewport={{ once: false, amount: 0.2 }}
                variants={{
                  hidden: {},
                  show: {
                    transition: { staggerChildren: 0.08, delayChildren: 0.2 },
                  },
                }}
                className="space-y-3 text-gray-700"
              >
                {[selectedDrop.feature_1, selectedDrop.feature_2, selectedDrop.feature_3]
                  .filter(Boolean)
                  .map((feature, i) => (
                    <motion.li
                      key={i}
                      variants={{
                        hidden: { opacity: 0, x: -20 },
                        show: { opacity: 1, x: 0 },
                      }}
                      transition={{ duration: 0.3 }}
                      className="flex items-center gap-3 text-sm sm:text-base"
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-[#62ff1f] inline-block shadow-[0_0_6px_rgba(98,255,31,0.35)]"></span>
                      {feature}
                    </motion.li>
                  ))}
              </motion.ul>
            )}

            <motion.div
              initial="hidden"
              whileInView="show"
              viewport={{ once: false, amount: 0.2 }}
              variants={{
                hidden: {},
                show: {
                  transition: { staggerChildren: 0.06, delayChildren: 0.2 },
                },
              }}
              className="mt-4 flex gap-3 overflow-x-auto pb-2 scrollbar-hide"
            >
              {[selectedDrop.main_image, ...(selectedDrop.sub_images || [])].map(
                (image, idx) => (
                  <motion.button
                    key={image + idx}
                    variants={{
                      hidden: { opacity: 0, y: 15 },
                      show: { opacity: 1, y: 0 },
                    }}
                    transition={{ duration: 0.35 }}
                    onClick={() => setSelectedImage(image)}
                    whileHover={{ y: -2, scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className={`flex-shrink-0 rounded-xl overflow-hidden border-2 transition-all duration-300 ${
                      selectedImage === image
                        ? "border-[#62ff1f] shadow-[0_0_12px_rgba(98,255,31,0.28)]"
                        : "border-gray-200 shadow-sm"
                    }`}
                  >
                    <img
                      src={getMediaUrl(image)}
                      alt="thumb"
                      className="w-20 h-16 sm:w-24 sm:h-18 lg:w-24 lg:h-18 object-cover"
                    />
                  </motion.button>
                )
              )}
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function ReviewsSection({ homepage, featuredReviews }) {
  const reviews = featuredReviews || [];
  const [reviewIndex, setReviewIndex] = useState(0);

  useEffect(() => {
    if (reviews.length <= 1) return;

    const interval = setInterval(() => {
      setReviewIndex((prev) => (prev + 1) % reviews.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [reviews.length]);

  const desktopReviews = () => {
    if (reviews.length === 0) return [];
    if (reviews.length === 1) return [reviews[0]];
    if (reviews.length === 2) {
      return [
        reviews[reviewIndex],
        reviews[(reviewIndex + 1) % reviews.length],
      ];
    }

    return [
      reviews[reviewIndex],
      reviews[(reviewIndex + 1) % reviews.length],
      reviews[(reviewIndex + 2) % reviews.length],
    ];
  };

  const mobileReview = reviews.length > 0 ? reviews[reviewIndex] : null;

  return (
    <motion.section
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: 0.9 }}
      viewport={{ once: false, amount: 0.2 }}
      className="relative py-14 sm:py-18 lg:py-20 px-4 sm:px-6 lg:px-8 overflow-hidden bg-gradient-to-br from-[#f8faf7] via-white to-[#eef9e8]"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(98,255,31,0.07)_0%,transparent_30%)]"></div>
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[260px] sm:w-[360px] h-[260px] sm:h-[360px] rounded-full bg-[#62ff1f]/8 blur-3xl"></div>

      <div className="relative z-10 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75 }}
          viewport={{ once: false, amount: 0.2 }}
          className="text-center mb-8 sm:mb-10"
        >
          <p className="text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#58d81f] mb-3">
            Social Proof
          </p>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-3 text-[#0f172a] leading-tight">
            {homepage?.reviews_title || "What People Say About Renora"}
          </h2>

          <p className="text-gray-500 max-w-2xl mx-auto text-sm sm:text-base">
            {homepage?.reviews_subtitle || "Real voices from the Renora community."}
          </p>
        </motion.div>

        {reviews.length === 0 ? (
          <p className="text-center text-gray-500">No featured reviews yet</p>
        ) : (
          <>
            {/* MOBILE: ONE CARD ONLY */}
            <div className="md:hidden flex justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={mobileReview?.id || reviewIndex}
                  initial={{ opacity: 0, x: 25, scale: 0.98 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -25, scale: 0.98 }}
                  transition={{ duration: 0.4 }}
                  className="w-full max-w-[320px] relative overflow-hidden rounded-[22px] border border-white/60 bg-white/50 backdrop-blur-xl shadow-[0_10px_28px_rgba(0,0,0,0.07)] p-4"
                >
                  <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#62ff1f] via-[#62ff1f]/50 to-transparent" />
                  <div className="absolute -top-4 -right-4 w-16 h-16 rounded-full bg-[#62ff1f]/10 blur-xl" />

                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex text-sm">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <span key={star}>
                            {star <= mobileReview.rating ? "⭐" : "☆"}
                          </span>
                        ))}
                      </div>

                      <div className="text-2xl leading-none text-[#62ff1f]/70 font-bold">
                        ”
                      </div>
                    </div>

                    <p className="text-[#1f2937] italic text-sm leading-relaxed mb-4 min-h-[52px]">
                      {mobileReview.comment}
                    </p>

                    <div className="pt-3 border-t border-black/5 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-black text-white flex items-center justify-center font-bold uppercase text-sm">
                        {(mobileReview.user?.name || "C").charAt(0)}
                      </div>

                      <div>
                        <p className="font-semibold text-[#111827] text-sm leading-none">
                          {mobileReview.user?.name || "Customer"}
                        </p>

                        <div className="flex items-center gap-2 flex-wrap text-[10px] text-gray-500 mt-1.5">
                          <span className="inline-block px-2 py-0.5 rounded-full bg-[#62ff1f]/12 text-[#3f9f18] border border-[#62ff1f]/20">
                            Verified
                          </span>
                          <span>{mobileReview.product?.name || ""}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* DESKTOP/TABLET */}
            <div className="hidden md:grid grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-5 place-items-center">
              <AnimatePresence mode="popLayout">
                {desktopReviews().map((review) => (
                  <motion.div
                    key={`${review.id}-${reviewIndex}`}
                    initial={{ opacity: 0, y: 25, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -20, scale: 0.98 }}
                    transition={{ duration: 0.45 }}
                    whileHover={{ y: -4, scale: 1.01 }}
                    className="w-full max-w-[320px] sm:max-w-[340px] relative overflow-hidden rounded-[22px] border border-white/60 bg-white/50 backdrop-blur-xl shadow-[0_10px_28px_rgba(0,0,0,0.07)] p-4 sm:p-5"
                  >
                    <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#62ff1f] via-[#62ff1f]/50 to-transparent" />
                    <div className="absolute -top-4 -right-4 w-16 h-16 rounded-full bg-[#62ff1f]/10 blur-xl" />

                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex text-sm sm:text-base">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <span key={star}>
                              {star <= review.rating ? "⭐" : "☆"}
                            </span>
                          ))}
                        </div>

                        <div className="text-2xl sm:text-3xl leading-none text-[#62ff1f]/70 font-bold">
                          ”
                        </div>
                      </div>

                      <p className="text-[#1f2937] italic text-sm sm:text-[15px] leading-relaxed mb-4 min-h-[52px]">
                        {review.comment}
                      </p>

                      <div className="pt-3 border-t border-black/5 flex items-center gap-3">
                        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black text-white flex items-center justify-center font-bold uppercase text-sm">
                          {(review.user?.name || "C").charAt(0)}
                        </div>

                        <div>
                          <p className="font-semibold text-[#111827] text-sm sm:text-base leading-none">
                            {review.user?.name || "Customer"}
                          </p>

                          <div className="flex items-center gap-2 flex-wrap text-[10px] sm:text-[11px] text-gray-500 mt-1.5">
                            <span className="inline-block px-2 py-0.5 rounded-full bg-[#62ff1f]/12 text-[#3f9f18] border border-[#62ff1f]/20">
                              Verified
                            </span>
                            <span>{review.product?.name || ""}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </>
        )}
      </div>
    </motion.section>
  );
}

function DropCountdown({ targetDate }) {
  const [timeLeft, setTimeLeft] = useState(getTimeLeft(targetDate));

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeLeft(targetDate));
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  return (
    <div>
      <p className="text-sm uppercase tracking-[0.18em] text-gray-500 mb-4">
        Next Drop In
      </p>

      <div className="flex justify-center gap-4 sm:gap-5">
        <TimeBox value={timeLeft.days} label="Days" />
        <TimeBox value={timeLeft.hours} label="Hrs" />
        <TimeBox value={timeLeft.minutes} label="Min" />
        <TimeBox value={timeLeft.seconds} label="Sec" />
      </div>
    </div>
  );
}

function TimeBox({ value, label }) {
  return (
    <div className="text-center">
      <div className="text-2xl sm:text-3xl font-extrabold text-gray-900">
        {String(value).padStart(2, "0")}
      </div>
      <div className="text-xs text-gray-500 mt-1">{label}</div>
    </div>
  );
}

function getTimeLeft(targetDate) {
  const difference = new Date(targetDate) - new Date();

  if (difference <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((difference / 1000 / 60) % 60),
    seconds: Math.floor((difference / 1000) % 60),
  };
}