import VehicleInspection from '../models/VehicleInspection.js';
import Booking from '../models/Booking.js';

// @desc   Submit a 4-side vehicle inspection
// @route  POST /api/inspections
export const createInspection = async (req, res) => {
  try {
    const { booking, photos, notes } = req.body;

    const bookingDoc = await Booking.findById(booking);
    if (!bookingDoc) return res.status(404).json({ success: false, message: 'Booking not found' });

    const inspection = await VehicleInspection.create({
      booking,
      valet: req.user._id,
      photos: photos || [],   // { front, back, left, right }
      notes: notes || '',
    });

    res.status(201).json({ success: true, data: inspection });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc   Get inspection by booking id
// @route  GET /api/inspections/:bookingId
export const getInspection = async (req, res) => {
  try {
    const inspection = await VehicleInspection.findOne({ booking: req.params.bookingId })
      .populate('valet', 'name');
    if (!inspection) return res.status(404).json({ success: false, message: 'Inspection not found' });
    res.json({ success: true, data: inspection });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
