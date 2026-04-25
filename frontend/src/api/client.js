import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL
    ? `${import.meta.env.VITE_API_URL}/api/v1`
    : "/api/v1",
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

export const classifyWaste  = (features)     => api.post("/classify", features);
export const fetchHistory   = (params)       => api.get("/history", { params });
export const fetchRecord    = (id)           => api.get(`/history/${id}`);
export const deleteRecord   = (id)           => api.delete(`/history/${id}`);
export const fetchStats     = ()             => api.get("/stats");
export const fetchHealth    = ()             => api.get("/health");

export default api;
