const express = require('express');
const router = express.Router();

const protect = require('../middleware/auth');
const {
  addBookmark,
  getBookmarks,
  removeBookmark
} = require('../controllers/bookmarkController');

// Add to shelf
router.post('/', protect, addBookmark);

// Get my shelf
router.get('/', protect, getBookmarks);

// Remove from shelf
router.delete('/:id', protect, removeBookmark);

module.exports = router;