import Valet from '../models/Valet.js';

// @desc    Register a valet profile
// @route   POST /api/valets
export const registerValetProfile = async (req, res) => {
  try {
    const existing = await Valet.findOne({ userId: req.user._id });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Valet profile already exists' });
    }

    const valet = await Valet.create({
      ...req.body,
      userId: req.user._id,
    });

    res.status(201).json({ success: true, data: valet });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Get all valets
// @route   GET /api/valets
export const getValets = async (req, res) => {
  try {
    const valets = await Valet.find({}).populate('userId', 'name email phone');
    res.json({ success: true, count: valets.length, data: valets });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Update valet status (availability)
// @route   PUT /api/valets/status
export const updateValetStatus = async (req, res) => {
  try {
    const { availability } = req.body;
    const valet = await Valet.findOneAndUpdate(
      { userId: req.user._id },
      { availability },
      { new: true, runValidators: true }
    );

    if (!valet) {
      return res.status(404).json({ success: false, message: 'Valet profile not found' });
    }

    res.json({ success: true, data: valet });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Update valet location
// @route   PUT /api/valets/location
export const updateValetLocation = async (req, res) => {
  try {
    const { currentLatitude, currentLongitude } = req.body;
    const valet = await Valet.findOneAndUpdate(
      { userId: req.user._id },
      { currentLatitude, currentLongitude },
      { new: true, runValidators: true }
    );

    if (!valet) {
      return res.status(404).json({ success: false, message: 'Valet profile not found' });
    }

    res.json({ success: true, data: valet });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
