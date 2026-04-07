// ─────────────────────────────────────────────────────────────
// PURE FUNCTION — no database calls, no side effects
// Input:  startTime string, endTime string, duration in minutes
// Output: array of slot objects { start: 'HH:MM', end: 'HH:MM' }
// ─────────────────────────────────────────────────────────────
const generateSlots = (startTime, endTime, duration) => {
  const slots = [];

  // Split '09:00' into hours=9 and minutes=0
  let [h, m] = startTime.split(":").map(Number);

  // Convert endTime to total minutes for easy comparison
  const [endH, endM] = endTime.split(":").map(Number);
  const endTotalMinutes = endH * 60 + endM;

  // Keep generating slots while current time + duration fits before end
  while (h * 60 + m + duration <= endTotalMinutes) {
    // Format current time as the slot start
    const slotStart = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;

    // Advance time by duration
    m += duration;
    if (m >= 60) {
      h += Math.floor(m / 60);
      m = m % 60;
    }

    // Format new time as the slot end
    const slotEnd = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;

    slots.push({ start: slotStart, end: slotEnd });
  }

  return slots;
};

// ─────────────────────────────────────────────────────────────
// HELPER — checks if a given date+time is in the past
// Compares slot start datetime against current time
// ─────────────────────────────────────────────────────────────
const isSlotInPast = (date, slotStart, minAdvanceHours = 1) => {
  const [h, m] = slotStart.split(":").map(Number);

  // Build the full datetime of this slot
  const slotDateTime = new Date(date);
  slotDateTime.setHours(h, m, 0, 0);

  // Calculate the earliest bookable time
  // minAdvanceHours=1 means customer cannot book a slot less than 1 hour from now
  const earliestBookable = new Date(
    Date.now() + minAdvanceHours * 60 * 60 * 1000,
  );

  return slotDateTime < earliestBookable;
};

module.exports = { generateSlots, isSlotInPast };
