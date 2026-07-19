// src/api/client.js
// Central axios instance + auth helpers.

import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const client = axios.create({ baseURL: API_URL });

client.interceptors.request.use((config) => {
  const token = localStorage.getItem("academicx_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function saveSession(token, user) {
  localStorage.setItem("academicx_token", token);
  localStorage.setItem("academicx_user", JSON.stringify(user));
}

export function getSession() {
  const token = localStorage.getItem("academicx_token");
  const userRaw = localStorage.getItem("academicx_user");
  if (!token || !userRaw) return null;
  try {
    return { token, user: JSON.parse(userRaw) };
  } catch {
    return null;
  }
}

export function clearSession() {
  localStorage.removeItem("academicx_token");
  localStorage.removeItem("academicx_user");
}

export default client;
