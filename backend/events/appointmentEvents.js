const EventEmitter = require('events');

/**
 * Custom EventEmitter class for appointment-related domain events.
 */
class AppointmentEmitter extends EventEmitter {}

// Export a single shared instance across the application
module.exports = new AppointmentEmitter();
