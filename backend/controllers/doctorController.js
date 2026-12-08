const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');

/**
 * GET /api/v1/doctors
 * Public endpoint returning all doctors and their consultation fees.
 */
const getDoctors = async (req, res, next) => {
  try {
    const doctors = await Doctor.find().sort({ name: 1 });
    res.status(200).json({
      success: true,
      doctors,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/v1/doctors/:id
 * Doctor-only endpoint to update doctor availability.
 */
const updateDoctorAvailability = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid doctor ID.',
      });
    }

    const { isAvailable, availableSlots } = req.body;
    const updates = {};

    if (typeof isAvailable === 'boolean') {
      updates.isAvailable = isAvailable;
    }
    if (Array.isArray(availableSlots)) {
      updates.availableSlots = availableSlots;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Provide isAvailable or availableSlots to update.',
      });
    }

    const doctor = await Doctor.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Doctor availability updated.',
      doctor,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDoctors, updateDoctorAvailability };
