const Bookmark = require('../models/Bookmark');
const Resource = require('../models/Resource');

// Add bookmark
const addBookmark = async (req, res) => {
  try {
    const { resourceId } = req.body;

    if (!resourceId) {
      return res.status(400).json({ message: 'Resource ID is required' });
    }

    const resource = await Resource.findById(resourceId).populate('uploadedBy', 'name role');

    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    const existing = await Bookmark.findOne({
      userId: req.user.id,
      resourceId
    });

    if (existing) {
      return res.status(200).json({ message: 'Already in shelf', bookmark: existing });
    }

    const bookmark = await Bookmark.create({
      userId: req.user.id,
      resourceId
    });

    return res.status(201).json({
      message: 'Added to shelf',
      bookmark
    });
  } catch (error) {
    console.error('Add bookmark error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// Get bookmarks
const getBookmarks = async (req, res) => {
  try {
    const bookmarks = await Bookmark.find({ userId: req.user.id })
      .populate({
        path: 'resourceId',
        populate: {
          path: 'uploadedBy',
          select: 'name role'
        }
      })
      .sort({ createdAt: -1 });

    const formatted = bookmarks
      .filter((b) => b.resourceId)
      .map((b) => ({
        _id: b._id,
        addedAt: b.createdAt,
        resource: {
          _id: b.resourceId._id,
          title: b.resourceId.title || 'Untitled Resource',
          description: b.resourceId.description || 'No description available',
          subject: b.resourceId.subject || 'General',
          tags: b.resourceId.tags || [],
          status: b.resourceId.status || 'pending',
          downloadsCount: b.resourceId.downloadsCount || 0,
          averageRating: b.resourceId.averageRating || 0,
          ratingsCount: b.resourceId.ratingsCount || 0,
          createdAt: b.resourceId.createdAt || null,
          uploadedBy: b.resourceId.uploadedBy || null
        }
      }));

    return res.json(formatted);
  } catch (error) {
    console.error('Get bookmarks error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// Remove bookmark
const removeBookmark = async (req, res) => {
  try {
    const bookmark = await Bookmark.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!bookmark) {
      return res.status(404).json({ message: 'Bookmark not found' });
    }

    return res.json({ message: 'Removed from shelf' });
  } catch (error) {
    console.error('Remove bookmark error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  addBookmark,
  getBookmarks,
  removeBookmark
};