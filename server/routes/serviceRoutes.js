import { Router } from 'express';
import {
  getAllServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
  getMyListings,
} from '../controllers/serviceController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = Router();

// Public routes
router.get('/', getAllServices);
router.get('/provider/my-listings', protect, authorize('provider'), getMyListings);
router.get('/:id', getServiceById);

// Protected routes
router.post('/', protect, authorize('provider'), createService);
router.put('/:id', protect, authorize('provider', 'admin'), updateService);
router.delete('/:id', protect, authorize('provider', 'admin'), deleteService);

export default router;
