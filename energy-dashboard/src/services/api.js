// src/services/api.js

const BASE_URL = "http://localhost:5000/api";

// ─── helpers ───────────────────────────────────────────────
const getToken = () => localStorage.getItem("token");

const headers = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${getToken()}`,
});

const handle = async (res) => {
  const data = await res.json();

  if (res.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    if (!window.__authRedirecting) {
      window.__authRedirecting = true;
      window.location.reload();
    }
    throw new Error(data.message || "Session expired");
  }

  if (!res.ok) throw new Error(data.message || "API error");
  return data;
};

// ─── AUTH ───────────────────────────────────────────────────
export const authAPI = {
  login: (email, password) =>
    fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    }).then(handle),

  register: (companyName, email, password) =>
    fetch(`${BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ companyName, email, password }),
    }).then(handle),
};

// ─── USER / PROFILE ───────────────────────────────────────────
export const userAPI = {
  getProfile: () =>
    fetch(`${BASE_URL}/users/me`, { headers: headers() }).then(handle),

  updateProfile: (data) =>
    fetch(`${BASE_URL}/users/me`, {
      method: "PUT",
      headers: headers(),
      body: JSON.stringify(data),
    }).then(handle),

  changePassword: (currentPassword, newPassword) =>
    fetch(`${BASE_URL}/users/me/password`, {
      method: "PUT",
      headers: headers(),
      body: JSON.stringify({ currentPassword, newPassword }),
    }).then(handle),
};

// ─── TEAM (admin only) ──────────────────────────────────────
export const teamAPI = {
  getAll: () =>
    fetch(`${BASE_URL}/users`, { headers: headers() }).then(handle),

  invite: (data) =>
    fetch(`${BASE_URL}/users`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify(data),
    }).then(handle),

  updateRole: (id, role) =>
    fetch(`${BASE_URL}/users/${id}/role`, {
      method: "PUT",
      headers: headers(),
      body: JSON.stringify({ role }),
    }).then(handle),

  delete: (id) =>
    fetch(`${BASE_URL}/users/${id}`, {
      method: "DELETE",
      headers: headers(),
    }).then(handle),
};

// ─── NOTIFICATIONS ──────────────────────────────────────────
export const notificationAPI = {
  getAll: () =>
    fetch(`${BASE_URL}/notifications`, { headers: headers() }).then(handle),

  markAsRead: (id) =>
    fetch(`${BASE_URL}/notifications/${id}/read`, {
      method: "PUT",
      headers: headers(),
    }).then(handle),

  markAllAsRead: () =>
    fetch(`${BASE_URL}/notifications/read-all`, {
      method: "PUT",
      headers: headers(),
    }).then(handle),

  delete: (id) =>
    fetch(`${BASE_URL}/notifications/${id}`, {
      method: "DELETE",
      headers: headers(),
    }).then(handle),

  clearAll: () =>
    fetch(`${BASE_URL}/notifications/clear`, {
      method: "DELETE",
      headers: headers(),
    }).then(handle),
};
// ─── AI Service ─────────────────────────────────────────────
const AI_URL = "http://localhost:8000/api/ai";

export const aiAPI = {

  // Module 1 — Détection anomalie
  detectAnomaly: (data) =>
    fetch(`${AI_URL}/anomaly/detect`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then((r) => r.json()),

  trainAnomaly: () =>
    fetch(`${AI_URL}/anomaly/train`, { method: "POST" }).then((r) => r.json()),

  // Module 2 — Prédiction
  getPrediction: (horizon = 24) =>
    fetch(`${AI_URL}/prediction?horizon=${horizon}`).then((r) => r.json()),

  trainPrediction: () =>
    fetch(`${AI_URL}/prediction/train`, { method: "POST" }).then((r) => r.json()),

  // Module 3 — Assistant NLP
  chat: (question) =>
    fetch(`${AI_URL}/assistant/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    }).then((r) => r.json()),

  getSuggestions: () =>
    fetch(`${AI_URL}/assistant/suggestions`).then((r) => r.json()),
};

// ─── KPI ────────────────────────────────────────────────────
export const kpiAPI = {
  getKPI: () =>
    fetch(`${BASE_URL}/kpi`, { headers: headers() }).then(handle),
};

// ─── ENERGY ─────────────────────────────────────────────────
export const energyAPI = {
  getAll: () =>
    fetch(`${BASE_URL}/energy`, { headers: headers() }).then(handle),

  getDevices: () =>
    fetch(`${BASE_URL}/energy/devices`, { headers: headers() }).then(handle),

  add: (data) =>
    fetch(`${BASE_URL}/energy`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify(data),
    }).then(handle),

  delete: (id) =>
    fetch(`${BASE_URL}/energy/${id}`, {
      method: "DELETE",
      headers: headers(),
    }).then(handle),

  deleteDevice: (deviceId) =>
    fetch(`${BASE_URL}/energy/devices/${encodeURIComponent(deviceId)}`, {
      method: "DELETE",
      headers: headers(),
    }).then(handle),
};

// ─── IOT ────────────────────────────────────────────────────
export const iotAPI = {
  send: (data) =>
    fetch(`${BASE_URL}/iot/send`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify(data),
    }).then(handle),
};