import {
  format,
  formatDistance,
  parseISO,
  isToday,
  isTomorrow,
} from "date-fns";

export const formatDate = (date) => format(new Date(date), "EEE, MMM d yyyy");

export const formatTime = (time) => {
  const [h, m] = time.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, "0")} ${ampm}`;
};

export const formatTimeRange = (start, end) =>
  `${formatTime(start)} — ${formatTime(end)}`;

export const formatDateTime = (date) =>
  format(new Date(date), "MMM d, yyyy h:mm a");

export const formatRelativeDay = (date) => {
  const d = new Date(date);
  if (isToday(d)) return "Today";
  if (isTomorrow(d)) return "Tomorrow";
  return format(d, "MMM d, yyyy");
};

export const formatRelative = (date) =>
  formatDistance(new Date(date), new Date(), { addSuffix: true });

// export const formatCurrency = (amount) =>
//   amount ? `PKR ${Number(amount).toLocaleString()}` : "Free";

export const formatCurrency = (amount) =>
  amount ? `$${Number(amount).toLocaleString()}` : "Free";

export const formatDay = (day) => day.charAt(0).toUpperCase() + day.slice(1);

export const formatDayShort = (day) => day.slice(0, 3).toUpperCase();

export const formatStatus = (status) =>
  status ? status.charAt(0).toUpperCase() + status.slice(1).toLowerCase() : "";
