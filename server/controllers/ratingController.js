const Rating = require("../models/Rating");
const Resource = require("../models/Resource");

// =======================================
// ADD / UPDATE RATING
// =======================================
const rate = async (req, res) => {
  try {
    const { resourceId, rating } = req.body;

    if (!resourceId || !rating) {
      return res
        .status(400)
        .json({ message: "resourceId and rating are required" });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Rating must be between 1 and 5" });
    }

    const resource = await Resource.findById(resourceId);
    if (!resource) {
      return res.status(404).json({ message: "Resource not found" });
    }

    const userId = req.user.id || req.user._id;

    let existingRating = await Rating.findOne({
      userId,
      resourceId,
    });

    if (existingRating) {
      existingRating.rating = rating;
      await existingRating.save();
    } else {
      await Rating.create({
        userId,
        resourceId,
        rating,
      });
    }

    // Recalculate average
    const ratings = await Rating.find({ resourceId });

    const ratingsCount = ratings.length;
    const averageRating =
      ratingsCount > 0
        ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratingsCount
        : 0;

    resource.averageRating = Number(averageRating.toFixed(1));
    resource.ratingsCount = ratingsCount;
    await resource.save();

    return res.json({
      message: "Rating submitted successfully",
      averageRating: resource.averageRating,
      ratingsCount: resource.ratingsCount,
      userRating: rating,
    });
  } catch (error) {
    console.error("Add rating error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// =======================================
// GET CURRENT USER'S RATING FOR A RESOURCE
// =======================================
const getMyRating = async (req, res) => {
  try {
    const { resourceId } = req.params;
    const userId = req.user.id || req.user._id;

    const existingRating = await Rating.findOne({
      resourceId,
      userId,
    });

    return res.json({
      rating: existingRating ? existingRating.rating : 0,
    });
  } catch (error) {
    console.error("Get my rating error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { rate, getMyRating };