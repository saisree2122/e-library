import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Bookmark, X, Star, Download } from "lucide-react";
import { Link } from "react-router-dom";

const API = "http://localhost:5000/api";

export default function Bookmarks() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("All Resources");
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  const fetchBookmarks = async () => {
    try {
      setLoading(true);

      const res = await axios.get(`${API}/bookmarks`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("Bookmarks API response:", res.data);

      if (Array.isArray(res.data)) {
        const normalized = res.data.map((item) => {
          const r = item.resource || item.resourceId || {};

          return {
            ...item,
            resource: {
              _id: r._id || item.resourceId || "",
              title: r.title || item.title || "Untitled Resource",
              description:
                r.description ||
                item.description ||
                "No description available",
              subject: r.subject || item.subject || "General",
              tags: r.tags || item.tags || [],
              status: r.status || item.status || "pending",
              downloadsCount: r.downloadsCount || item.downloadsCount || 0,
              averageRating: r.averageRating || item.averageRating || 0,
              ratingsCount: r.ratingsCount || item.ratingsCount || 0,
              createdAt: r.createdAt || item.createdAt || null,
              uploadedBy: r.uploadedBy || item.uploadedBy || null,
              fileUrl: r.fileUrl || item.fileUrl || "",
              filePath: r.filePath || item.filePath || "",
            },
          };
        });

        setItems(normalized);
      } else {
        setItems([]);
      }
    } catch (err) {
      console.error("Fetch bookmarks error:", err);
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookmarks();
  }, []);

  const removeBookmark = async (bookmarkId) => {
    try {
      await axios.delete(`${API}/bookmarks/${bookmarkId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setItems((prev) => prev.filter((item) => item._id !== bookmarkId));
    } catch (err) {
      console.error("Remove bookmark error:", err);
    }
  };

  const safeItems = Array.isArray(items) ? items : [];

  const filteredItems = useMemo(() => {
    if (filter === "All Resources") return safeItems;

    return safeItems.filter((item) => {
      const subject = item?.resource?.subject || "";
      return subject.toLowerCase() === filter.toLowerCase();
    });
  }, [safeItems, filter]);

  const totalResources = safeItems.length;

  const subjectsCount = new Set(
    safeItems.map((item) => item?.resource?.subject).filter(Boolean)
  ).size;

  const approvedCount = safeItems.filter(
    (item) => item?.resource?.status === "approved"
  ).length;

  const pendingCount = safeItems.filter(
    (item) => item?.resource?.status === "pending"
  ).length;

  const uniqueSubjects = [
    "All Resources",
    ...new Set(safeItems.map((item) => item?.resource?.subject).filter(Boolean)),
  ];

  const formatDate = (date) => {
    if (!date) return null;
    const d = new Date(date);
    if (isNaN(d.getTime())) return null;
    return d.toLocaleDateString("en-GB");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-lg font-semibold text-slate-700">
        Loading My Shelf...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f9fb] px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
            My Shelf
          </h1>
          <p className="text-slate-600 text-base md:text-lg mt-2">
            Your personal collection of saved resources
          </p>
        </div>

        {/* Stats Card */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-200 px-6 py-8 md:px-10 md:py-10 mb-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center mb-8">
            <div>
              <p className="text-4xl md:text-5xl font-bold text-orange-500">
                {totalResources}
              </p>
              <p className="text-slate-700 mt-2 text-base md:text-lg">
                Total Resources
              </p>
            </div>
            <div>
              <p className="text-4xl md:text-5xl font-bold text-slate-700">
                {subjectsCount}
              </p>
              <p className="text-slate-700 mt-2 text-base md:text-lg">
                Subjects
              </p>
            </div>
            <div>
              <p className="text-4xl md:text-5xl font-bold text-slate-700">
                {approvedCount}
              </p>
              <p className="text-slate-700 mt-2 text-base md:text-lg">
                Approved
              </p>
            </div>
            <div>
              <p className="text-4xl md:text-5xl font-bold text-slate-700">
                {pendingCount}
              </p>
              <p className="text-slate-700 mt-2 text-base md:text-lg">
                Pending
              </p>
            </div>
          </div>

          {/* Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <label className="text-2xl font-semibold text-slate-800">
              Sort by:
            </label>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full sm:w-[240px] border border-orange-300 rounded-2xl px-5 py-3 text-lg bg-white outline-none focus:ring-2 focus:ring-orange-300"
            >
              {uniqueSubjects.map((subject, index) => (
                <option key={index} value={subject}>
                  {subject}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Empty State */}
        {filteredItems.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-md border border-gray-200 p-14 text-center">
            <Bookmark className="mx-auto text-gray-400 mb-5" size={56} />
            <h2 className="text-3xl font-bold text-slate-800 mb-3">
              Your shelf is empty
            </h2>
            <p className="text-slate-500 text-lg mb-8">
              Start building your personal library by bookmarking useful resources
            </p>
            <Link
              to="/"
              className="inline-block bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-2xl text-lg font-semibold transition"
            >
              Browse Library
            </Link>
          </div>
        ) : (
          <>
            {/* Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredItems.map((item) => {
                const r = item?.resource || {};

                return (
                  <div
                    key={item?._id}
                    className="group relative bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col min-h-[390px]"
                  >
                    {/* Remove Button */}
                    <button
                      onClick={() => removeBookmark(item?._id)}
                      className="absolute top-4 right-4 bg-red-500 hover:bg-red-600 text-white w-9 h-9 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-200 z-10 shadow flex items-center justify-center"
                      title="Remove from shelf"
                    >
                      <X size={16} strokeWidth={3} />
                    </button>

                    {/* Card Content */}
                    <div className="p-6 flex-1 flex flex-col">
                      {/* Top row */}
                      <div className="flex items-center justify-between mb-4">
                        <span
                          className={`text-xs font-semibold px-3 py-1 rounded-full ${
                            r.status === "approved"
                              ? "bg-green-100 text-green-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {r.status === "approved" ? "Approved" : "Pending"}
                        </span>

                        <span className="text-sm text-slate-500">
                          {formatDate(r.createdAt) || "N/A"}
                        </span>
                      </div>

                      {/* Title */}
                      <h3 className="text-[17px] md:text-[18px] font-bold text-slate-900 leading-8 mb-4 min-h-[64px]">
                        {r.title || "Untitled Resource"}
                      </h3>

                      {/* Subject */}
                      <div className="mb-4">
                        <span className="bg-yellow-100 text-yellow-700 text-sm font-medium px-4 py-1.5 rounded-full">
                          {r.subject || "General"}
                        </span>
                      </div>

                      {/* Description */}
                      <p className="text-slate-600 text-[15px] leading-7 min-h-[88px] mb-4">
                        {r.description || "No description available"}
                      </p>

                      {/* Tags */}
                      <div className="flex flex-wrap gap-2 min-h-[42px] mb-4">
                        {Array.isArray(r.tags) && r.tags.length > 0 ? (
                          <>
                            {r.tags.slice(0, 3).map((tag, index) => (
                              <span
                                key={index}
                                className="text-[11px] bg-slate-100 text-slate-500 px-2.5 py-1 rounded-full font-medium"
                              >
                                #{tag}
                              </span>
                            ))}
                            {r.tags.length > 3 && (
                              <span className="text-[11px] bg-slate-100 text-slate-500 px-2.5 py-1 rounded-full font-medium">
                                +{r.tags.length - 3}
                              </span>
                            )}
                          </>
                        ) : (
                          <span className="text-sm text-slate-400">No tags</span>
                        )}
                      </div>

                      <div className="mt-auto">
                        <div className="border-t pt-4">
                          <div className="flex items-center justify-between text-slate-600 text-sm mb-3">
                            <div className="flex items-center gap-2">
                              <Star
                                size={15}
                                className="fill-yellow-400 text-yellow-400"
                              />
                              <span>
                                {Number(r.averageRating || 0).toFixed(1)} (
                                {r.ratingsCount || 0})
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              <Download size={15} />
                              <span>{r.downloadsCount || 0}</span>
                            </div>
                          </div>

                          <div className="text-center text-sm text-slate-500">
                            Added {formatDate(item?.addedAt || r?.createdAt) || "Recently"}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}