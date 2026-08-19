/**
 * API Service — thin wrapper around fetch for calling the Flask backend.
 * All functions return parsed JSON. Errors are thrown as exceptions.
 */

const API_BASE = "http://13.201.106.22:5000/api";

/**
 * Generic fetch wrapper with error handling.
 */
async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;

  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.message || `API error: ${response.status}`);
  }

  return response.json();
}

/** GET /api/resources — list all resources, with optional filters */
export function getResources(filters = {}) {
  const params = new URLSearchParams();
  if (filters.type) params.set("type", filters.type);
  if (filters.status) params.set("status", filters.status);

  const query = params.toString();
  return request(`/resources${query ? `?${query}` : ""}`);
}

/** GET /api/resources/summary — counts by type and status */
export function getResourceSummary() {
  return request("/resources/summary");
}

/** POST /api/resources/refresh — trigger fresh fetch from AWS */
export function refreshResources() {
  return request("/resources/refresh", { method: "POST" });
}

/** GET /api/health — backend health check */
export function getHealth() {
  return request("/health");
}
