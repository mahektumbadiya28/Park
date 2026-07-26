import express from 'express';
import { protect } from '../middleware/auth.js';
import {
  createOrder,
  verifyPayment,
  getPaymentHistory
} from '../controllers/paymentController.js';

const router = express.Router();

router.use(protect);

router.post('/create-order', createOrder);
router.post('/verify', verifyPayment);
router.get('/history', getPaymentHistory);

export default router;
