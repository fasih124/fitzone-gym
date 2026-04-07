import api from "./axios";

// Analytics
export const getAnalyticsOverview = () => api.get("/admin/analytics/overview");
export const getAnalyticsTrends = () => api.get("/admin/analytics/trends");
export const getAnalyticsBusyHours = () =>
  api.get("/admin/analytics/busyhours");
export const getStaffPerformance = () =>
  api.get("/admin/analytics/staffperformance");

// Customers
export const getCustomers = (params) => api.get("/admin/customers", { params });
// params: { search?, page?, limit? }
export const getCustomerById = (id) => api.get(`/admin/customers/${id}`);

// Appointments
export const getAdminAppointments = (params) =>
  api.get("/admin/appointments", { params });
// params: { status?, staffId?, startDate?, endDate?, page?, limit? }

export const createWalkIn = (data) =>
  api.post("/admin/appointments/walkin", data);
// data: { customerName, customerPhone?, staffId, date, startTime, endTime, serviceId?, reason? }

// Settings
export const getSettings = () => api.get("/admin/settings");
export const updateSettings = (data) => api.put("/admin/settings", data);

// Export CSV
export const exportCSV = async (startDate, endDate) => {
  const response = await api.get("/admin/export", {
    params: { startDate, endDate },
    responseType: "blob",
  });
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `appointments-${Date.now()}.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};
