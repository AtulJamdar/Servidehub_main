import User from '../models/User.js';
import Service from '../models/Service.js';
import Booking from '../models/Booking.js';

// ─── @route   GET /api/admin/stats ───────────────────────────
const getDashboardStats = async (req, res, next) => {
  try {
    const [totalUsers, totalServices, totalBookings, pendingBookings] = await Promise.all([
      User.countDocuments(),
      Service.countDocuments({ isActive: true }),
      Booking.countDocuments(),
      Booking.countDocuments({ status: 'pending' }),
    ]);

    res.json({ success: true, stats: { totalUsers, totalServices, totalBookings, pendingBookings } });
  } catch (error) {
    next(error);
  }
};

// ─── @route   GET /api/admin/users ───────────────────────────
const getAllUsers = async (req, res, next) => {
  try {
    const { role } = req.query;
    const query = role ? { role } : {};
    const users = await User.find(query).sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (error) {
    next(error);
  }
};

// ─── @route   PUT /api/admin/users/:id/status ────────────────
const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    if (user.role === 'admin') return res.status(403).json({ success: false, message: 'Cannot suspend admin.' });

    user.isActive = !user.isActive;
    await user.save();

    res.json({
      success: true,
      message: `User ${user.isActive ? 'activated' : 'suspended'}`,
      isActive: user.isActive,
    });
  } catch (error) {
    next(error);
  }
};

// ─── @route   GET /api/admin/bookings ────────────────────────
const getAllBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate('customer', 'name email')
      .populate('provider', 'name email')
      .populate('service', 'title category')
      .sort({ createdAt: -1 });
    res.json({ success: true, bookings });
  } catch (error) {
    next(error);
  }
};

// ─── @route   DELETE /api/admin/services/:id ─────────────────
const removeService = async (req, res, next) => {
  try {
    const service = await Service.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!service) return res.status(404).json({ success: false, message: 'Service not found.' });
    res.json({ success: true, message: 'Service deactivated by admin.' });
  } catch (error) {
    next(error);
  }
};

export { getDashboardStats, getAllUsers, toggleUserStatus, getAllBookings, removeService };
