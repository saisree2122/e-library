const User = require('../models/User');
const Resource = require('../models/Resource');

// ✅ GET PENDING RESOURCES
const pending = async (req, res) => {
  try {
    const items = await Resource.find({ status: 'pending' })
      .populate('uploadedBy', 'name role')
      .sort({ createdAt: -1 });

    return res.json(items);
  } catch (error) {
    console.error('Pending error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// ✅ APPROVE RESOURCE
const approve = async (req, res) => {
  try {
    const { id } = req.params;

    const r = await Resource.findByIdAndUpdate(
      id,
      { status: 'approved' },
      { new: true }
    );

    if (!r) return res.status(404).json({ message: 'Not found' });

    return res.json({ message: 'Approved successfully', resource: r });
  } catch (error) {
    console.error('Approve error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// ✅ REJECT RESOURCE
const reject = async (req, res) => {
  try {
    const { id } = req.params;

    const r = await Resource.findByIdAndUpdate(
      id,
      { status: 'rejected' },
      { new: true }
    );

    if (!r) return res.status(404).json({ message: 'Not found' });

    return res.json({ message: 'Rejected successfully', resource: r });
  } catch (error) {
    console.error('Reject error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// ✅ GET USERS
const users = async (req, res) => {
  try {
    const items = await User.find().select('-password').sort({ createdAt: -1 });
    return res.json(items);
  } catch (error) {
    console.error('Users error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// ✅ BLOCK USER
const block = async (req, res) => {
  try {
    const u = await User.findByIdAndUpdate(
      req.params.id,
      { isBlocked: true },
      { new: true }
    ).select('-password');

    if (!u) return res.status(404).json({ message: 'Not found' });

    return res.json(u);
  } catch (error) {
    console.error('Block error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// ✅ UNBLOCK USER
const unblock = async (req, res) => {
  try {
    const u = await User.findByIdAndUpdate(
      req.params.id,
      { isBlocked: false },
      { new: true }
    ).select('-password');

    if (!u) return res.status(404).json({ message: 'Not found' });

    return res.json(u);
  } catch (error) {
    console.error('Unblock error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// ✅ STATS
const stats = async (req, res) => {
  try {
    const topDownloads = await Resource.find({ status: 'approved' })
      .sort({ downloadsCount: -1 })
      .limit(10)
      .select('title downloadsCount');

    const bySubject = await Resource.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: '$subject', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    return res.json({ topDownloads, bySubject });
  } catch (error) {
    console.error('Stats error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  approve,
  reject,
  pending,
  users,
  block,
  unblock,
  stats
};