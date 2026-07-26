import ParkingSpace from '../models/ParkingSpace.js';

// @desc   List all approved, available spots
// @route  GET /api/spots
export const listSpots = async (req, res) => {
  try {
    const spots = await ParkingSpace.find({ isAvailable: true })
      .populate('ownerId', 'name email');
    res.json({ success: true, count: spots.length, data: spots });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc   Get a single spot
// @route  GET /api/spots/:id
export const getSpot = async (req, res) => {
  try {
    const spot = await ParkingSpace.findById(req.params.id).populate('ownerId', 'name email');
    if (!spot) return res.status(404).json({ success: false, message: 'Spot not found' });
    res.json({ success: true, data: spot });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc   Create a parking spot (provider only)
// @route  POST /api/spots
export const createSpot = async (req, res) => {
  try {
    const { address, pricePerHour, hourlyRate, totalSlots, latitude, longitude, title, availableFrom, availableTill } = req.body;
    const spot = await ParkingSpace.create({
      ownerId: req.user._id,
      title: title || address,
      address,
      hourlyRate: hourlyRate || pricePerHour,
      totalSlots: totalSlots || 1,
      latitude: latitude || 23.0225,
      longitude: longitude || 72.5714,
      availableFrom: availableFrom || '08:00',
      availableTill: availableTill || '22:00',
    });
    res.status(201).json({ success: true, data: spot });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc   Get spots owned by current provider
// @route  GET /api/spots/mine
export const mySpots = async (req, res) => {
  try {
    const spots = await ParkingSpace.find({ ownerId: req.user._id });
    res.json({ success: true, count: spots.length, data: spots });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc   Update a spot
// @route  PUT /api/spots/:id
export const updateSpot = async (req, res) => {
  try {
    const spot = await ParkingSpace.findOneAndUpdate(
      { _id: req.params.id, ownerId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!spot) return res.status(404).json({ success: false, message: 'Spot not found or unauthorized' });
    res.json({ success: true, data: spot });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc   Delete a spot
// @route  DELETE /api/spots/:id
export const deleteSpot = async (req, res) => {
  try {
    const spot = await ParkingSpace.findOneAndDelete({ _id: req.params.id, ownerId: req.user._id });
    if (!spot) return res.status(404).json({ success: false, message: 'Spot not found or unauthorized' });
    res.json({ success: true, message: 'Spot removed' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc   Admin: toggle spot availability
// @route  PATCH /api/spots/:id/approve
export const approveSpot = async (req, res) => {
  try {
    const { approved } = req.body;
    const spot = await ParkingSpace.findByIdAndUpdate(
      req.params.id,
      { isAvailable: approved },
      { new: true }
    );
    if (!spot) return res.status(404).json({ success: false, message: 'Spot not found' });
    res.json({ success: true, data: spot });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
