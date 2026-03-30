const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Resource = require("../models/Resource");

console.log("✅ Resource model loaded successfully");

// =======================================
// TEST ROUTE
// =======================================
router.get("/test", (req, res) => {
  console.log("✅ TEST ROUTE HIT");
  return res.json({ message: "Resources route working" });
});

// =======================================
// DOWNLOAD COUNT INCREMENT
// =======================================
router.put("/download/:id", async (req, res) => {
  try {
    console.log("🔥 DOWNLOAD ROUTE HIT:", req.params.id);

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }

    const resource = await Resource.findByIdAndUpdate(
      req.params.id,
      { $inc: { downloadsCount: 1 } },
      { new: true }
    );

    if (!resource) {
      return res.status(404).json({ message: "Resource not found" });
    }

    console.log("✅ Download incremented:", resource.downloadsCount);

    return res.json({
      downloadsCount: resource.downloadsCount,
    });
  } catch (err) {
    console.error("❌ Download route error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// =======================================
// GET ALL RESOURCES
// =======================================
router.get("/", async (req, res) => {
  try {
    const resources = await Resource.find()
      .populate("uploadedBy", "name role")
      .sort({ createdAt: -1 });

    return res.json(resources);
  } catch (err) {
    console.error("❌ Get all resources error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// =======================================
// GET SINGLE RESOURCE
// =======================================
router.get("/:id", async (req, res) => {
  try {
    console.log("📄 GET SINGLE RESOURCE:", req.params.id);

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid resource ID" });
    }

    const resource = await Resource.findById(req.params.id).populate(
      "uploadedBy",
      "name role"
    );

    if (!resource) {
      return res.status(404).json({ message: "Resource not found" });
    }

    return res.json(resource);
  } catch (err) {
    console.error("❌ Get single resource error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

module.exports = router;

