import User from '../models/User.js';
import Booking from '../models/Booking.js';
import ParkingSpace from '../models/ParkingSpace.js';
import ParkingAnalytics from '../models/ParkingAnalytics.js';

// @desc   Get admin overview stats
// @route  GET /api/admin/stats
export const getStats = async (req, res) => {
  try {
    const [totalUsers, totalSpots, totalBookings, pendingSpots] = await Promise.all([
      User.countDocuments(),
      ParkingSpace.countDocuments(),
      Booking.countDocuments(),
      ParkingSpace.countDocuments({ isApproved: false }),
    ]);

    const revenue = await Booking.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } }
    ]);

    res.json({
      success: true,
      data: {
        totalUsers,
        totalSpots,
        totalBookings,
        pendingSpots,
        totalRevenue: revenue[0]?.total || 0,
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc   Get all users
// @route  GET /api/admin/users
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort('-createdAt');
    res.json({ success: true, count: users.length, data: users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc   Update a user's role or status
// @route  PATCH /api/admin/users/:id
export const updateUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true }).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};
