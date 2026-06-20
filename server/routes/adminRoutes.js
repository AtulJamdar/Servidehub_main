import { Router } from 'express';
import {
  getDashboardStats,
  getAllUsers,
  toggleUserStatus,
  getAllBookings,
  removeService,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = Router();

// All admin routes require auth + admin role
router.use(protect, authorize('admin'));

router.get('/stats', getDashboardStats);
router.get('/users', getAllUsers);
router.put('/users/:id/status', toggleUserStatus);
router.get('/bookings', getAllBookings);
router.delete('/services/:id', removeService);

export default router;
