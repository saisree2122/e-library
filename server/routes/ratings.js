const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth");
const {
  rate,
  getMyRating,
} = require("../controllers/ratingController");

// Add / update rating
router.post("/", authMiddleware, rate);

// Get current logged in user's rating for one resource
router.get("/:resourceId", authMiddleware, getMyRating);

module.exports = router;