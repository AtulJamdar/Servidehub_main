import Booking from '../models/Booking.js';
import Service from '../models/Service.js';
import sendEmail from '../utils/sendEmail.js';

// ─── @route   POST /api/bookings ─────────────────────────────
// ─── @access  Private (customer)
const createBooking = async (req, res, next) => {
  try {
    const { serviceId, date, timeSlot, notes } = req.body;

    const service = await Service.findById(serviceId).populate('provider', 'name email');
    if (!service || !service.isActive) {
      return res.status(404).json({ success: false, message: 'Service not found.' });
    }

    if (service.provider._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot book your own service.' });
    }

    const booking = await Booking.create({
      service: serviceId,
      customer: req.user._id,
      provider: service.provider._id,
      date,
      timeSlot,
      notes,
      totalPrice: service.price,
    });

    sendEmail({
      to: service.provider.email,
      subject: 'New Booking Request — ServiceHub',
      html: `
        <h2>New Booking Request</h2>
        <p><strong>${req.user.name}</strong> has requested to book your service: <strong>${service.title}</strong></p>
        <p><strong>Date:</strong> ${new Date(date).toDateString()}</p>
        <p><strong>Time:</strong> ${timeSlot}</p>
        <p>Log in to your dashboard to confirm or reject this booking.</p>
      `,
    }).catch(console.error);

    await Service.findByIdAndUpdate(serviceId, { $inc: { totalBookings: 1 } });

    res.status(201).json({
      success: true,
      message: 'Booking request sent. Waiting for provider confirmation.',
      booking,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'This time slot is already booked.' });
    }
    next(error);
  }
};

// ─── @route   GET /api/bookings/mine ─────────────────────────
// ─── @access  Private (customer)
const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ customer: req.user._id })
      .populate('service', 'title city category images price')
      .populate('provider', 'name avatar')
      .sort({ createdAt: -1 });

    res.json({ success: true, bookings });
  } catch (error) {
    next(error);
  }
};

// ─── @route   GET /api/bookings/provider ─────────────────────
// ─── @access  Private (provider)
const getProviderBookings = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = { provider: req.user._id };
    if (status) query.status = status;

    const bookings = await Booking.find(query)
      .populate('service', 'title')
      .populate('customer', 'name email phone')
      .sort({ date: 1 });

    res.json({ success: true, bookings });
  } catch (error) {
    next(error);
  }
};

// ─── @route   PUT /api/bookings/:id/status ───────────────────
// ─── @access  Private (provider | customer)
const updateBookingStatus = async (req, res, next) => {
  try {
    const { status, rejectionReason } = req.body;
    const booking = await Booking.findById(req.params.id)
      .populate('customer', 'name email')
      .populate('service', 'title');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const isProvider = booking.provider.toString() === req.user._id.toString();
    const isCustomer = booking.customer._id.toString() === req.user._id.toString();

    if (!isProvider && !isCustomer) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    if (isCustomer && status !== 'cancelled') {
      return res.status(400).json({ success: false, message: 'Customers can only cancel bookings.' });
    }

    if (isProvider && !['confirmed', 'rejected', 'completed'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status update.' });
    }

    booking.status = status;
    if (status === 'rejected' && rejectionReason) {
      booking.rejectionReason = rejectionReason;
    }
    await booking.save();

    const statusMessages = {
      confirmed: 'Your booking has been confirmed! ✅',
      rejected: `Your booking was rejected. Reason: ${rejectionReason || 'Not specified'}`,
      completed: 'Your booking has been marked as completed.',
      cancelled: 'Your booking has been cancelled.',
    };

    sendEmail({
      to: booking.customer.email,
      subject: `Booking Update — ${booking.service.title}`,
      html: `<h2>Booking Status Update</h2><p>${statusMessages[status]}</p>`,
    }).catch(console.error);

    res.json({ success: true, message: `Booking ${status}`, booking });
  } catch (error) {
    next(error);
  }
};

export { createBooking, getMyBookings, getProviderBookings, updateBookingStatus };
