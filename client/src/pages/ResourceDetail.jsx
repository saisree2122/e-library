import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Download,
  Bookmark,
  Star,
  User,
  Calendar,
  MessageCircle,
  NotebookPen,
} from "lucide-react";

const API = "http://localhost:5000/api";

export default function ResourceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [resource, setResource] = useState(null);
  const [user, setUser] = useState(null);
  const [note, setNote] = useState("");
  const [notes, setNotes] = useState([]);
  const [hoverRating, setHoverRating] = useState(0);
  const [selectedRating, setSelectedRating] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submittingNote, setSubmittingNote] = useState(false);
  const [submittingRating, setSubmittingRating] = useState(false);

  const token = localStorage.getItem("token");

  // -----------------------------
  // Fetch logged in user
  // -----------------------------
  const fetchUser = async () => {
    try {
      if (!token) {
        setUser(null);
        return null;
      }

      const res = await axios.get(`${API}/auth/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setUser(res.data);
      return res.data;
    } catch (err) {
      console.error("User fetch error:", err);
      setUser(null);
      return null;
    }
  };

  // -----------------------------
  // Fetch resource details
  // -----------------------------
  const fetchResource = async () => {
    try {
      const res = await axios.get(`${API}/resources/${id}`, {
        headers: token
          ? {
              Authorization: `Bearer ${token}`,
            }
          : {},
      });

      setResource(res.data);
    } catch (err) {
      console.error("Resource fetch error:", err);
    }
  };

  // -----------------------------
  // Fetch comments / notes
  // -----------------------------
  const fetchNotes = async () => {
    try {
      const res = await axios.get(`${API}/comments?resourceId=${id}`);
      setNotes(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Fetch notes error:", err);
      setNotes([]);
    }
  };

  // -----------------------------
  // Fetch current user's rating
  // -----------------------------
  const fetchUserRating = async () => {
    try {
      if (!token) {
        setSelectedRating(0);
        return;
      }

      const res = await axios.get(`${API}/ratings/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setSelectedRating(Number(res.data?.rating) || 0);
    } catch (err) {
      console.error("Fetch user rating error:", err);
      setSelectedRating(0);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);

      const loggedUser = await fetchUser();
      await fetchResource();
      await fetchNotes();

      if (loggedUser?.role === "student") {
        await fetchUserRating();
      } else {
        setSelectedRating(0);
      }

      setLoading(false);
    };

    loadData();
  }, [id]);

  // -----------------------------
  // Download resource (FINAL FIX)
  // -----------------------------
  const handleDownload = async () => {
    console.log("📥 Download button clicked");

    if (!resource?.filePath) {
      alert("File not found");
      return;
    }

    try {
      console.log("📄 Resource ID:", id);

      // 1. Increment count FIRST
      const res = await axios.put(
        `${API}/resources/download/${id}`,
        {},
        {
          headers: token
            ? {
                Authorization: `Bearer ${token}`,
              }
            : {},
        }
      );

      console.log("✅ Download API success:", res.data);

      // 2. Update UI instantly
      setResource((prev) => ({
        ...prev,
        downloadsCount: res.data.downloadsCount ?? (prev?.downloadsCount || 0) + 1,
      }));
    } catch (err) {
      console.error("❌ Download count API failed:", err);
    }

    try {
      // 3. Open PDF after count call
      const cleanPath = resource.filePath.replace(/\\/g, "/");
      const encodedPath = cleanPath
        .split("/")
        .map(encodeURIComponent)
        .join("/");

      // cache-busting added
      const fileUrl = `http://localhost:5000/${encodedPath}?t=${Date.now()}`;

      console.log("📂 Opening file:", fileUrl);

      window.open(fileUrl, "_blank");
    } catch (err) {
      console.error("❌ Open file error:", err);
      alert("Failed to open file");
    }
  };

  // -----------------------------
  // Add to shelf
  // -----------------------------
  const handleBookmark = async () => {
    try {
      if (!token) {
        alert("Please login first");
        return;
      }

      await axios.post(
        `${API}/bookmarks`,
        { resourceId: id },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Added to My Shelf successfully!");
    } catch (err) {
      console.error("Bookmark error:", err);
      alert(err?.response?.data?.message || "Failed to add to shelf");
    }
  };

  const isStudent = user?.role === "student";

  // -----------------------------
  // Submit rating
  // -----------------------------
  const handleRating = async (rating) => {
    if (!token) {
      alert("Please login first");
      return;
    }

    if (!isStudent) {
      alert("Only students can rate resources");
      return;
    }

    setSelectedRating(rating);

    try {
      setSubmittingRating(true);

      const res = await axios.post(
        `${API}/ratings`,
        {
          resourceId: id,
          rating,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setResource((prev) => ({
        ...prev,
        averageRating: res.data.averageRating,
        ratingsCount: res.data.ratingsCount,
        rating: {
          avg: res.data.averageRating,
          count: res.data.ratingsCount,
        },
      }));
    } catch (err) {
      console.error("Rating error:", err);
      alert(err?.response?.data?.message || "Failed to submit rating");
      await fetchUserRating();
      await fetchResource();
    } finally {
      setSubmittingRating(false);
    }
  };

  // -----------------------------
  // Submit note
  // -----------------------------
  const handleAddNote = async () => {
    try {
      if (!token) {
        alert("Please login first");
        return;
      }

      if (user?.role !== "student") {
        alert("Only students can add notes");
        return;
      }

      if (!note.trim()) {
        alert("Please write something first");
        return;
      }

      setSubmittingNote(true);

      await axios.post(
        `${API}/comments`,
        {
          resourceId: id,
          comment: note,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setNote("");
      await fetchNotes();
    } catch (err) {
      console.error("Add note error:", err);
      alert(err?.response?.data?.message || "Failed to add note");
    } finally {
      setSubmittingNote(false);
    }
  };

  if (loading || !resource) {
    return (
      <div className="min-h-screen flex items-center justify-center text-lg font-semibold text-slate-700">
        Loading resource...
      </div>
    );
  }

  const avgRating = Number(
    resource?.averageRating ?? resource?.rating?.avg ?? 0
  ).toFixed(1);

  const ratingsCount =
    resource?.ratingsCount ?? resource?.rating?.count ?? 0;

  const downloadsCount = resource?.downloadsCount || 0;

  const createdAt = resource?.createdAt
    ? new Date(resource.createdAt).toLocaleDateString("en-GB")
    : "N/A";

  return (
    <div className="min-h-screen bg-[#f8f9fb] px-4 sm:px-6 lg:px-8 py-10">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* LEFT SIDE */}
        <div className="lg:col-span-2 space-y-8">
          {/* Main Card */}
          <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-8">
            <h1 className="text-4xl font-bold text-slate-900 mb-5">
              {resource?.title || "Untitled Resource"}
            </h1>

            {/* Badges */}
            <div className="flex flex-wrap gap-3 mb-6">
              <span className="bg-yellow-100 text-yellow-700 px-4 py-1.5 rounded-full text-sm font-semibold">
                {resource?.subject || "General"}
              </span>

              <span
                className={`px-4 py-1.5 rounded-full text-sm font-semibold ${
                  resource?.status === "approved"
                    ? "bg-green-100 text-green-700"
                    : "bg-yellow-100 text-yellow-700"
                }`}
              >
                {resource?.status === "approved" ? "Approved" : "Pending"}
              </span>
            </div>

            {/* Description */}
            <p className="text-slate-700 text-lg leading-8 mb-6">
              {resource?.description || "No description available"}
            </p>

            {/* Tags */}
            <div className="flex flex-wrap gap-3 mb-8">
              {Array.isArray(resource?.tags) && resource.tags.length > 0 ? (
                resource.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="bg-slate-100 text-slate-600 px-4 py-1.5 rounded-full text-sm font-medium"
                  >
                    #{tag}
                  </span>
                ))
              ) : (
                <span className="text-slate-400">No tags</span>
              )}
            </div>

            <div className="border-t pt-6">
              {/* Meta */}
              <div className="flex flex-wrap items-center gap-8 text-slate-600 mb-6">
                <div className="flex items-center gap-2">
                  <User size={18} />
                  <span>
                    By{" "}
                    <span className="font-semibold">
                      {resource?.uploadedBy?.name || "Admin"}
                    </span>{" "}
                    ({resource?.uploadedBy?.role || "admin"})
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Calendar size={18} />
                  <span>{createdAt}</span>
                </div>
              </div>

              {/* Rating Display */}
              <div className="flex items-center gap-4 mb-8 flex-wrap">
                <span className="text-4xl font-bold text-slate-900">
                  {avgRating}
                </span>

                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={26}
                      className={`${
                        star <= Math.round(Number(avgRating))
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-gray-300"
                      }`}
                    />
                  ))}
                </div>

                <span className="text-slate-500 text-lg">
                  ({ratingsCount} ratings)
                </span>
              </div>

              {/* Buttons */}
              <div className="flex flex-wrap gap-4">
               <button
  onClick={handleDownload}
  className="flex items-center gap-3 bg-slate-900 hover:bg-slate-800 text-white px-8 py-4 rounded-2xl font-semibold text-lg transition"
>
  <Download size={20} />
  Download
</button>

                <button
                  onClick={handleBookmark}
                  className="flex items-center gap-3 border border-orange-300 text-orange-600 hover:bg-orange-50 px-8 py-4 rounded-2xl font-semibold text-lg transition"
                >
                  <Bookmark size={20} />
                  Add to Shelf
                </button>
              </div>
            </div>
          </div>

          {/* Rating Box */}
          <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">
              Rate This Resource
            </h2>

            {!user ? (
              <p className="text-slate-500 text-lg">
                Please login as a student to rate this resource.
              </p>
            ) : !isStudent ? (
              <p className="text-slate-500 text-lg">
                Only students can rate resources.
              </p>
            ) : (
              <div className="flex items-center gap-4 flex-wrap">
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={34}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => !submittingRating && handleRating(star)}
                      className={`cursor-pointer transition ${
                        star <= (hoverRating || selectedRating)
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-gray-300"
                      } ${
                        submittingRating ? "opacity-60 cursor-not-allowed" : ""
                      }`}
                    />
                  ))}
                </div>

                <span className="text-slate-600 text-lg">
                  {selectedRating > 0
                    ? `Your rating: ${selectedRating}/5`
                    : "Click to rate"}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="space-y-6">
          {/* Notebook */}
          <div className="bg-[#fffaf1] rounded-3xl border border-yellow-200 shadow-sm p-7">
            <div className="flex items-center gap-3 mb-5">
              <NotebookPen className="text-orange-500" size={26} />
              <h2 className="text-2xl font-bold text-slate-900">Notebook</h2>
            </div>

            {!user ? (
              <>
                <p className="text-slate-600 mb-5 text-lg">
                  Sign in to add notes and comments
                </p>
                <button
                  onClick={() => navigate("/auth")}
                  className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-2xl font-semibold text-lg transition"
                >
                  Sign In
                </button>
              </>
            ) : !isStudent ? (
              <p className="text-slate-500 text-lg">
                Only students can add notebook notes.
              </p>
            ) : (
              <>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Write your thoughts, notes, or questions..."
                  className="w-full min-h-[130px] border border-orange-300 rounded-2xl p-4 text-base outline-none focus:ring-2 focus:ring-orange-300 resize-none mb-4"
                />
                <button
                  onClick={handleAddNote}
                  disabled={submittingNote}
                  className="w-full bg-orange-400 hover:bg-orange-500 text-white py-3 rounded-2xl font-semibold text-lg transition disabled:opacity-60"
                >
                  {submittingNote ? "Adding..." : "Add Note"}
                </button>
              </>
            )}
          </div>

          {/* Community Notes */}
          <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-7">
            <div className="flex items-center gap-3 mb-5">
              <MessageCircle className="text-slate-600" size={24} />
              <h2 className="text-2xl font-bold text-slate-900">
                Community Notes ({notes.length})
              </h2>
            </div>

            {notes.length === 0 ? (
              <p className="text-slate-500 text-lg">
                No notes yet. Be the first to share your thoughts!
              </p>
            ) : (
              <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2">
                {notes.map((n) => (
                  <div
                    key={n._id}
                    className="bg-slate-50 border-l-4 border-yellow-400 rounded-2xl p-4"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <p className="text-slate-800 text-base">
                        {n.comment || n.content}
                      </p>
                      <p className="text-sm text-slate-500 whitespace-nowrap ml-4">
                        {new Date(n.createdAt).toLocaleDateString("en-GB")}
                      </p>
                    </div>

                    <p className="text-sm text-slate-500">
                      — {n.userId?.name || "Student"}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}