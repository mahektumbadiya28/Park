import Payment from '../models/Payment.js';
import Booking from '../models/Booking.js';

// @desc    Create a payment order (e.g. Stripe/Razorpay)
// @route   POST /api/payment/create-order
export const createOrder = async (req, res) => {
  try {
    const { bookingId, amount, paymentMethod } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Mock order creation
    const transactionId = `txn_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

    const payment = await Payment.create({
      bookingId,
      userId: req.user._id,
      amount,
      paymentMethod: paymentMethod || 'card',
      transactionId,
      status: 'pending' // Initial status
    });

    res.status(201).json({ success: true, transactionId, paymentId: payment._id });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Verify payment
// @route   POST /api/payment/verify
export const verifyPayment = async (req, res) => {
  try {
    const { paymentId, transactionId, status } = req.body;

    const payment = await Payment.findById(paymentId);
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found' });
    }

    // Mock verification
    payment.status = status || 'completed';
    payment.transactionId = transactionId || payment.transactionId;
    await payment.save();

    // Update booking payment status
    if (payment.status === 'completed') {
      await Booking.findByIdAndUpdate(payment.bookingId, { paymentStatus: 'paid' });
    }

    res.json({ success: true, data: payment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get payment history for user
// @route   GET /api/payment/history
export const getPaymentHistory = async (req, res) => {
  try {
    const payments = await Payment.find({ userId: req.user.id })
      .populate('bookingId');
    res.json({ success: true, count: payments.length, data: payments });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
