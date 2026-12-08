const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const appointmentEvents = require('../events/appointmentEvents');

// Allowed forward-only status transitions
const NEXT_STATUS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

/**
 * Normalizes a date string (YYYY-MM-DD or ISO) to midnight UTC
 * so same-day bookings compare consistently.
 */
const toMidnightUTC = (dateInput) => {
  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput)) {
    return new Date(`${dateInput}T00:00:00.000Z`);
  }
  const d = new Date(dateInput);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
};

/**
 * Helper to find an appointment by MongoDB _id or appointmentNo.
 * Throws CastError if idOrNo looks like an invalid ObjectId when no appointmentNo matches.
 */
const findAppointmentByIdentifier = async (idOrNo) => {
  if (mongoose.Types.ObjectId.isValid(idOrNo)) {
    return Appointment.findById(idOrNo);
  }
  if (typeof idOrNo === 'string' && idOrNo.startsWith('MS')) {
    return Appointment.findOne({ appointmentNo: idOrNo });
  }
  // Trigger Mongoose CastError handling in global errorHandler for invalid ObjectIds
  return Appointment.findById(idOrNo);
};

/**
 * POST /api/v1/appointments
 * Creates a new appointment for the logged-in patient.
 */
const createAppointment = async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot, visitType = 'in-person' } = req.body;

    // 1. Validate doctor existence and availability
    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({
        success: false,
        message: !doctor
          ? 'Doctor does not exist.'
          : 'Selected doctor is currently unavailable.',
      });
    }

    // 2. Store appointment date at midnight UTC
    const appointmentDate = toMidnightUTC(date);

    // 3. Prevent double booking (ignore cancelled appointments)
    const existingBooking = await Appointment.findOne({
      doctorId,
      date: appointmentDate,
      timeSlot,
      status: { $ne: 'cancelled' },
    });

    if (existingBooking) {
      return res.status(409).json({
        success: false,
        message: 'This time slot is already booked for the selected doctor.',
      });
    }

    // 4. Calculate fee on the server (ignore any fee sent by frontend)
    const fee =
      visitType === 'video'
        ? Math.round(doctor.consultationFee * 0.8)
        : doctor.consultationFee;

    // 5. Generate unique appointmentNo: MS + timestamp + 3 random digits
    const randomDigits = Math.floor(100 + Math.random() * 900);
    const appointmentNo = `MS${Date.now()}${randomDigits}`;

    const appointment = await Appointment.create({
      appointmentNo,
      patientId: req.user.id,
      doctorId: doctor._id,
      date: appointmentDate,
      timeSlot,
      visitType,
      fee,
      status: 'booked',
    });

    // Emit background reminder event without blocking the HTTP 201 response
    appointmentEvents.emit('appointment-booked', {
      appointmentNo: appointment.appointmentNo,
      doctorName: doctor.name,
      date,
      timeSlot,
    });

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully.',
      appointment,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/appointments
 * Doctor/Admin endpoint returning all appointments sorted newest first,
 * with patient and doctor details populated.
 */
const getAllAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find()
      .sort({ date: -1, createdAt: -1 })
      .populate('patientId', 'name email phone')
      .populate('doctorId', 'name specialization');

    res.status(200).json({
      success: true,
      appointments,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/appointments/my
 * Returns logged-in patient's appointments sorted by date newest first,
 * with doctor name and specialization populated.
 */
const getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1, createdAt: -1 })
      .populate('doctorId', 'name specialization');

    res.status(200).json({
      success: true,
      appointments,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/v1/appointments/:id/cancel
 * Allows only the appointment owner to cancel when status is 'booked'.
 */
const cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await findAppointmentByIdentifier(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only cancel your own appointments.',
      });
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel an appointment with status '${appointment.status}'. Only booked appointments can be cancelled.`,
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();

    res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully.',
      appointment,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/v1/appointments/:id/status
 * Doctor-only endpoint enforcing forward-only status transitions:
 * booked -> checked-in -> in-consultation -> completed
 */
const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'New status is required.',
      });
    }

    const appointment = await findAppointmentByIdentifier(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    const allowedNext = NEXT_STATUS[appointment.status];
    if (!allowedNext || allowedNext !== status) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from '${appointment.status}' to '${status}'.`,
      });
    }

    appointment.status = status;
    await appointment.save();

    res.status(200).json({
      success: true,
      message: 'Appointment status updated.',
      appointment,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createAppointment,
  getAllAppointments,
  getMyAppointments,
  cancelAppointment,
  updateAppointmentStatus,
};
