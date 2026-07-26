import Booking from '../models/Booking.js';
import ParkingSpace from '../models/ParkingSpace.js';

// @desc   Create a booking
// @route  POST /api/bookings
export const createBooking = async (req, res) => {
  try {
    const { spot: spotId, startTime, endTime, vehicleId } = req.body;
    const spot = await ParkingSpace.findById(spotId);
    if (!spot || !spot.isAvailable) {
      return res.status(400).json({ success: false, message: 'Spot not available' });
    }

    const hours = Math.max(1, Math.ceil((new Date(endTime) - new Date(startTime)) / 3600000));
    const totalPrice = hours * spot.pricePerHour;

    const booking = await Booking.create({
      car_owner: req.user._id,
      parking_spot: spotId,
      vehicle: vehicleId,
      startTime,
      endTime,
      totalPrice,
    });

    await ParkingSpace.findByIdAndUpdate(spotId, { isAvailable: false });
    res.status(201).json({ success: true, data: booking });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc   Get current user's bookings
// @route  GET /api/bookings
export const myBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ car_owner: req.user._id })
      .populate('parking_spot', 'address pricePerHour')
      .sort('-createdAt');
    res.json({ success: true, count: bookings.length, data: bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc   Get available jobs for valets (pending bookings)
// @route  GET /api/bookings/available
export const availableJobs = async (req, res) => {
  try {
    const jobs = await Booking.find({ status: 'pending', valet_driver: null })
      .populate('parking_spot', 'address latitude longitude')
      .populate('car_owner', 'name phone')
      .sort('startTime');
    res.json({ success: true, count: jobs.length, data: jobs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc   Accept / complete / cancel a booking (valet or owner)
// @route  POST /api/bookings/:id/action
export const bookingAction = async (req, res) => {
  try {
    const { action } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    const role = req.user.role;

    if (action === 'accept' && role === 'valet') {
      booking.valet_driver = req.user._id;
      booking.status = 'confirmed';
    } else if (action === 'complete' && (role === 'valet' || role === 'owner')) {
      booking.status = 'completed';
      await ParkingSpace.findByIdAndUpdate(booking.parking_spot, { isAvailable: true });
    } else if (action === 'cancel') {
      booking.status = 'cancelled';
      await ParkingSpace.findByIdAndUpdate(booking.parking_spot, { isAvailable: true });
    } else {
      return res.status(400).json({ success: false, message: 'Invalid action or permission denied' });
    }

    await booking.save();
    res.json({ success: true, data: booking });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc   Admin: get all bookings
// @route  GET /api/bookings/all
export const allBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('car_owner', 'name email')
      .populate('parking_spot', 'address')
      .populate('valet_driver', 'name')
      .sort('-createdAt');
    res.json({ success: true, count: bookings.length, data: bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
