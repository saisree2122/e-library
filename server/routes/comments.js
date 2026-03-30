const express = require("express");
const router = express.Router();

const Comment = require("../models/Comment");
const Resource = require("../models/Resource");
const protect = require("../middleware/auth");

// =======================================
// GET COMMENTS BY RESOURCE ID
// =======================================
router.get("/", async (req, res) => {
  try {
    const { resourceId } = req.query;

    if (!resourceId) {
      return res.status(400).json({ message: "resourceId is required" });
    }

    const comments = await Comment.find({ resourceId })
      .populate("userId", "name role")
      .sort({ createdAt: -1 });

    return res.json(comments);
  } catch (error) {
    console.error("Get comments error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// =======================================
// ADD COMMENT / NOTE
// =======================================
router.post("/", protect, async (req, res) => {
  try {
    const { resourceId, content } = req.body;

    if (!resourceId || !content?.trim()) {
      return res.status(400).json({
        message: "resourceId and content are required",
      });
    }

    const resource = await Resource.findById(resourceId);

    if (!resource) {
      return res.status(404).json({ message: "Resource not found" });
    }

    const comment = await Comment.create({
      resourceId,
      userId: req.user.id,
      content: content.trim(),
    });

    const populatedComment = await Comment.findById(comment._id).populate(
      "userId",
      "name role"
    );

    return res.status(201).json(populatedComment);
  } catch (error) {
    console.error("Add comment error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// =======================================
// DELETE OWN COMMENT
// =======================================
router.delete("/:id", protect, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    if (comment.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not allowed" });
    }

    await Comment.findByIdAndDelete(req.params.id);

    return res.json({ message: "Comment deleted successfully" });
  } catch (error) {
    console.error("Delete comment error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

module.exports = router;