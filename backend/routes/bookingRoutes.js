import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
  createBooking, myBookings, availableJobs, bookingAction, allBookings
} from '../controllers/bookingController.js';

const router = express.Router();

router.get('/', protect, myBookings);
router.post('/', protect, authorize('owner'), createBooking);
router.get('/all', protect, authorize('admin'), allBookings);
router.get('/available', protect, authorize('valet'), availableJobs);
router.post('/:id/action', protect, bookingAction);

export default router;
