import api from "./axios";

// Public — no auth needed
export const getSlots = ({ staffId, date }) =>
  api.get("/appointments/slots", { params: { staffId, date } });

// Customer
export const bookAppointment = (data) => api.post("/appointments", data);
// data shape: { staffId, date, startTime, endTime, serviceId?, reason? }

export const getMyAppointments = () => api.get("/appointments/my");
// Returns: { upcoming: [...], past: [...], totalUpcoming, totalPast }

export const cancelAppointment = (id, data) =>
  api.put(`/appointments/${id}/cancel`, data);
// data shape: { reason? }

// Staff
export const getSchedule = () => api.get("/appointments/schedule");
// Returns: { today: [...], upcoming: [...], totalToday, totalUpcoming }

export const updateAppointmentStatus = (id, data) =>
  api.put(`/appointments/${id}/status`, data);
// data shape: { status: 'completed'|'no-show', notes? }
