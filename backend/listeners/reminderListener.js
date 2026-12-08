const appointmentEvents = require('../events/appointmentEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

appointmentEvents.on('appointment-booked', async (payload) => {
  try {
    const { appointmentNo, doctorName, date, timeSlot } = payload || {};
    console.log(
      `[REMINDER] start | ${new Date().toISOString()} | ${appointmentNo} | Dr. ${doctorName} | ${date} ${timeSlot}`
    );
    await delay(2000);
    console.log(
      `[REMINDER] done  | ${new Date().toISOString()} | ${appointmentNo} | SMS reminder sent`
    );
  } catch (err) {
    console.error('[REMINDER] error |', err.message);
  }
});
