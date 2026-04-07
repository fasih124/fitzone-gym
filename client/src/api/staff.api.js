import api from "./axios";

// Public
export const getStaff = ({ businessId } = {}) =>
  api.get("/staff", { params: { businessId } });
// Returns: { staff: [...], total }
// Each staff: { id, name, email, avatar, speciality, bio, rating,
//               totalReviews, services, workingDays }

export const getStaffById = (id) => api.get(`/staff/${id}`);
// Returns: { staff: { id, name, speciality, availabilitySummary, services, ... } }

// Staff role
export const getMyProfile = () => api.get("/staff/my-profile");
// Returns: { profile: { id, availability, blockedDates, services, ... } }

export const updateAvailability = (data) =>
  api.put("/staff/availability", data);
// data: { availability: { monday: { isWorking, startTime, endTime, slotDuration } },
//         blockedDates: ['2026-04-01'] }

// Admin role
export const createStaff = (data) => api.post("/staff", data);
export const updateStaff = (id, data) => api.put(`/staff/${id}`, data);
export const deleteStaff = (id) => api.delete(`/staff/${id}`);
