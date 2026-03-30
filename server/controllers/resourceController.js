const Resource = require("../models/Resource");
const Rating = require("../models/Rating");
const path = require("path");
const mongoose = require("mongoose");

// =======================================
// CREATE RESOURCE
// =======================================
const create = async (req, res) => {
  try {
    if (!req.file && !req.body.fileUrl && !req.body.filePath) {
      return res.status(400).json({ message: "File required" });
    }

    const { title, description, subject, tags, fileUrl, fileType, status } =
      req.body;

    const resource = await Resource.create({
      title,
      description,
      subject,
      tags: tags
        ? Array.isArray(tags)
          ? tags
          : String(tags)
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean)
        : [],
      filePath: req.file
        ? path.join("uploads", path.basename(req.file.path))
        : req.body.filePath || "",
      fileUrl: fileUrl || "",
      fileType: fileType || "pdf",
      status: status || (req.user?.role === "admin" ? "approved" : "pending"),
      uploadedBy: req.user.id,
      downloadsCount: 0,
    });

    return res.status(201).json(resource);
  } catch (error) {
    console.error("Create resource error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// =======================================
// LIST RESOURCES
// =======================================
const list = async (req, res) => {
  try {
    const items = await Resource.find()
      .populate("uploadedBy", "name role")
      .sort({ createdAt: -1 });

    const ids = items.map((i) => i._id);

    let avgRatings = [];
    if (ids.length > 0) {
      avgRatings = await Rating.aggregate([
        { $match: { resourceId: { $in: ids } } },
        {
          $group: {
            _id: "$resourceId",
            avg: { $avg: "$rating" },
            count: { $sum: 1 },
          },
        },
      ]);
    }

    const ratingById = Object.fromEntries(
      avgRatings.map((r) => [
        String(r._id),
        {
          avg: Number(r.avg.toFixed(1)),
          count: r.count,
        },
      ])
    );

    return res.json(
      items.map((i) => {
        const rating = ratingById[String(i._id)] || { avg: 0, count: 0 };

        return {
          ...i.toObject(),
          averageRating: rating.avg,
          ratingsCount: rating.count,
        };
      })
    );
  } catch (error) {
    console.error("List resources error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// =======================================
// GET SINGLE RESOURCE
// =======================================
const getOne = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid resource ID" });
    }

    const item = await Resource.findById(req.params.id).populate(
      "uploadedBy",
      "name role"
    );

    if (!item) {
      return res.status(404).json({ message: "Resource not found" });
    }

    const rating = await Rating.aggregate([
      { $match: { resourceId: item._id } },
      {
        $group: {
          _id: "$resourceId",
          avg: { $avg: "$rating" },
          count: { $sum: 1 },
        },
      },
    ]);

    const avg = rating[0]?.avg || 0;
    const count = rating[0]?.count || 0;

    return res.json({
      ...item.toObject(),
      averageRating: Number(avg.toFixed(1)),
      ratingsCount: count,
    });
  } catch (error) {
    console.error("Get resource error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// =======================================
// DELETE RESOURCE
// =======================================
const remove = async (req, res) => {
  try {
    const item = await Resource.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ message: "Not found" });
    }

    if (String(item.uploadedBy) !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }

    await item.deleteOne();
    return res.json({ message: "Deleted" });
  } catch (error) {
    console.error("Delete resource error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// =======================================
// INCREMENT DOWNLOAD COUNT
// =======================================
const incrementDownload = async (req, res) => {
  try {
    console.log("✅ incrementDownload controller called");

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid resource ID" });
    }

    const item = await Resource.findByIdAndUpdate(
      req.params.id,
      { $inc: { downloadsCount: 1 } },
      { new: true }
    );

    if (!item) {
      return res.status(404).json({ message: "Not found" });
    }

    console.log("✅ Download incremented:", item.downloadsCount);

    return res.json({
      message: "Download count updated",
      downloadsCount: item.downloadsCount,
    });
  } catch (error) {
    console.error("Increment download error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = {
  create,
  list,
  getOne,
  remove,
  incrementDownload,
};