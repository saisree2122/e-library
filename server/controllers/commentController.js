const Comment = require("../models/Comment");

const add = async (req, res) => {
  try {
    const { resourceId, comment } = req.body;

    if (!resourceId || !comment) {
      return res.status(400).json({ message: "resourceId and comment are required" });
    }

    const c = await Comment.create({
      resourceId,
      userId: req.user.id,
      comment,
    });

    const populatedComment = await Comment.findById(c._id)
      .populate("userId", "name username email role");

    return res.status(201).json(populatedComment);
  } catch (error) {
    console.error("Add comment error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const list = async (req, res) => {
  try {
    const { resourceId } = req.query;

    let filter = {};
    if (resourceId) {
      filter.resourceId = resourceId;
    }

    const items = await Comment.find(filter)
      .populate("userId", "name username email role")
      .sort({ createdAt: -1 });

    return res.json(items);
  } catch (error) {
    console.error("List comments error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { add, list };