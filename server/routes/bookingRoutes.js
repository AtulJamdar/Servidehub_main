import { Router } from 'express';
import {
  createBooking,
  getMyBookings,
  getProviderBookings,
  updateBookingStatus,
} from '../controllers/bookingController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/', protect, authorize('customer'), createBooking);
router.get('/mine', protect, authorize('customer'), getMyBookings);
router.get('/provider', protect, authorize('provider'), getProviderBookings);
router.put('/:id/status', protect, authorize('customer', 'provider'), updateBookingStatus);

export default router;
