const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');
const cache = require('../config/cache');

const DOCTORS_CACHE_KEY = 'doctors:all';

/**
 * GET /api/v1/doctors
 * Public endpoint returning all doctors and their consultation fees.
 * Uses node-cache (TTL 60s) and sets X-Cache: HIT or MISS.
 */
const getDoctors = async (req, res, next) => {
  try {
    const cachedDoctors = cache.get(DOCTORS_CACHE_KEY);

    if (cachedDoctors) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        doctors: cachedDoctors,
      });
    }

    const doctors = await Doctor.find().sort({ name: 1 }).lean();
    cache.set(DOCTORS_CACHE_KEY, doctors);

    res.set('X-Cache', 'MISS');
    res.status(200).json({
      success: true,
      doctors,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/doctors
 * Admin-only endpoint to add a new doctor and invalidate the doctors cache.
 */
const createDoctor = async (req, res, next) => {
  try {
    const { name, specialization, consultationFee, isAvailable } = req.body;

    if (!name || !specialization || consultationFee === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Name, specialization, and consultationFee are required.',
      });
    }

    const doctor = await Doctor.create({
      name: name.trim(),
      specialization: specialization.trim(),
      consultationFee: Number(consultationFee),
      isAvailable: typeof isAvailable === 'boolean' ? isAvailable : true,
    });

    // Invalidate cached doctor list so the new doctor appears immediately
    cache.del(DOCTORS_CACHE_KEY);

    res.status(201).json({
      success: true,
      message: 'Doctor added successfully.',
      doctor,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/v1/doctors/:id
 * Doctor-only endpoint to update doctor availability.
 * Invalidates the doctors cache so the next GET fetches fresh data.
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

    // Invalidate cached doctor list
    cache.del(DOCTORS_CACHE_KEY);

    res.status(200).json({
      success: true,
      message: 'Doctor availability updated.',
      doctor,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDoctors, createDoctor, updateDoctorAvailability };
