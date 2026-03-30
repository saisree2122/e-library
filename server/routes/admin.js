const express = require('express');
const router = express.Router();

const protect = require('../middleware/auth');
const { permit } = require('../middleware/auth');
const Resource = require('../models/Resource');
const User = require('../models/User');

// Only admin can access all admin routes
router.use(protect, permit('admin'));

// ==============================
// GET DASHBOARD STATS
// ==============================
router.get('/stats', async (req, res) => {
  try {
    const totalResources = await Resource.countDocuments();
    const totalUsers = await User.countDocuments();
    const approvedResources = await Resource.countDocuments({ status: 'approved' });
    const pendingResources = await Resource.countDocuments({ status: 'pending' });
    const activeUsers = await User.countDocuments({ isBlocked: false });
    const blockedUsers = await User.countDocuments({ isBlocked: true });

    res.json({
      totalResources,
      totalUsers,
      approvedResources,
      pendingResources,
      activeUsers,
      blockedUsers
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ message: 'Failed to fetch stats' });
  }
});

// ==============================
// GET ALL USERS
// ==============================
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    console.error('Admin get users error:', error);
    res.status(500).json({ message: 'Failed to fetch users' });
  }
});

// ==============================
// BLOCK USER
// ==============================
router.put('/users/block/:id', async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { isBlocked: true },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'User blocked successfully',
      user: updatedUser
    });
  } catch (error) {
    console.error('Block user error:', error);
    res.status(500).json({ message: 'Failed to block user' });
  }
});

// ==============================
// UNBLOCK USER
// ==============================
router.put('/users/unblock/:id', async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { isBlocked: false },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'User unblocked successfully',
      user: updatedUser
    });
  } catch (error) {
    console.error('Unblock user error:', error);
    res.status(500).json({ message: 'Failed to unblock user' });
  }
});

// ==============================
// GET ALL RESOURCES
// ==============================
router.get('/resources', async (req, res) => {
  try {
    const resources = await Resource.find()
      .populate('uploadedBy', 'name email role')
      .sort({ createdAt: -1 });

    res.json(resources);
  } catch (error) {
    console.error('Admin get resources error:', error);
    res.status(500).json({ message: 'Failed to fetch resources' });
  }
});

// ==============================
// APPROVE RESOURCE
// ==============================
router.put('/resources/:id/approve', async (req, res) => {
  try {
    const updated = await Resource.findByIdAndUpdate(
      req.params.id,
      { status: 'approved' },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    res.json({ message: 'Resource approved', resource: updated });
  } catch (error) {
    console.error('Approve resource error:', error);
    res.status(500).json({ message: 'Failed to approve resource' });
  }
});

// ==============================
// DELETE RESOURCE
// ==============================
router.delete('/resources/:id', async (req, res) => {
  try {
    const deleted = await Resource.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    res.json({ message: 'Resource deleted successfully' });
  } catch (error) {
    console.error('Delete resource error:', error);
    res.status(500).json({ message: 'Failed to delete resource' });
  }
});

module.exports = router;