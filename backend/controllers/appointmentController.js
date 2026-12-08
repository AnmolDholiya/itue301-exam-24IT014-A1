const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');

const ALLOWED_STATUSES = ['booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'];

/**
 * Helper to find an appointment by MongoDB _id or appointmentNo.
 */
const findAppointmentByIdentifier = async (idOrNo) => {
  if (mongoose.Types.ObjectId.isValid(idOrNo)) {
    return Appointment.findById(idOrNo);
  }
  return Appointment.findOne({ appointmentNo: idOrNo });
};

/**
 * POST /api/v1/appointments
 * Creates a new appointment for the logged-in patient.
 */
const createAppointment = async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      });
    }

    if (!doctor.isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'Selected doctor is currently unavailable.',
      });
    }

    const existingBooking = await Appointment.findOne({
      doctor: doctorId,
      date,
      timeSlot,
      status: { $ne: 'cancelled' },
    });

    if (existingBooking) {
      return res.status(409).json({
        success: false,
        message: 'This time slot is already booked for the selected doctor.',
      });
    }

    // Calculate fee on the server (never trust client-sent fee)
    const fee =
      visitType === 'video'
        ? Math.round(doctor.consultationFee * 0.8)
        : doctor.consultationFee;

    const appointmentNo = `MS-${Date.now().toString().slice(-6)}`;

    const appointment = await Appointment.create({
      appointmentNo,
      patient: req.user.id,
      doctor: doctor._id,
      doctorName: doctor.name,
      date,
      timeSlot,
      visitType,
      status: 'booked',
      fee,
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
 * GET /api/v1/appointments/my
 * Returns only the logged-in patient's appointments.
 */
const getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patient: req.user.id }).sort({ createdAt: -1 });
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
 * Allows only the appointment owner to cancel their appointment.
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

    if (appointment.patient.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only cancel your own appointments.',
      });
    }

    if (appointment.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Appointment is already cancelled.',
      });
    }

    if (appointment.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Completed appointments cannot be cancelled.',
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
 * Doctor-only endpoint to update appointment status.
 */
const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status || !ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed values: ${ALLOWED_STATUSES.join(', ')}.`,
      });
    }

    const appointment = await findAppointmentByIdentifier(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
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
  getMyAppointments,
  cancelAppointment,
  updateAppointmentStatus,
};
