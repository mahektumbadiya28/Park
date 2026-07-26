import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { getStats, getAllUsers, updateUser } from '../controllers/adminController.js';

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/stats', getStats);
router.get('/users', getAllUsers);
router.patch('/users/:id', updateUser);

export default router;
