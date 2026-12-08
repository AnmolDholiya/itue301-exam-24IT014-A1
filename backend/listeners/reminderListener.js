const appointmentEvents = require('../events/appointmentEvents');

let isRegistered = false;

/**
 * Registers the 'appointment-booked' background reminder listener once at server startup.
 */
const registerReminderListener = () => {
  if (isRegistered) return;

  appointmentEvents.on('appointment-booked', async (payload) => {
    try {
      const { appointmentNo, doctorName, date, timeSlot } = payload || {};

      if (!appointmentNo || !doctorName) {
        throw new Error('Missing appointment details for reminder.');
      }

      console.log(
        `[REMINDER] start [${new Date().toISOString()}] - Appointment #${appointmentNo} with ${doctorName} on ${date} at ${timeSlot}`
      );

      // Simulate a 2-second SMS reminder service delay
      await new Promise((resolve) => setTimeout(resolve, 2000));

      console.log(
        `[REMINDER] done  [${new Date().toISOString()}] - SMS reminder sent for #${appointmentNo}`
      );
    } catch (error) {
      // Catch and log errors so background listener failures never crash the server
      console.error(`[REMINDER] error [${new Date().toISOString()}]: ${error.message}`);
    }
  });

  isRegistered = true;
};

module.exports = registerReminderListener;
