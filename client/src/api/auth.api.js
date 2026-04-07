import api from "./axios";

export const loginUser = (data) => api.post("/auth/login", data);
export const registerUser = (data) => api.post("/auth/register", data);
// export const getMe = () => api.get("/auth/me");
export const getMe = () => api.get("/auth/me");
export const forgotPassword = (data) => api.post("/auth/forgotpassword", data);
export const resetPassword = (data) => api.post("/auth/resetpassword", data);

// Note: check your backend for exact paths — common variants below
// If your backend uses /auth/updatedetails → change accordingly
// TO DO : not done yet
// export const updateProfile = (data) => api.put("/auth/updatedetails", data);
// export const changePassword = (data) => api.put("/auth/updatepassword", data);
