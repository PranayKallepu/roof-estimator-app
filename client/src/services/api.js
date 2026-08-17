// Thin fetch wrapper. All endpoints, payload shapes, and values (labels,
// rates, multipliers) are driven entirely by what the API returns - this
// file never hardcodes a question, option, or price.

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api";

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });

  const isJson = res.headers.get("content-type")?.includes("application/json");
  const body = isJson ? await res.json() : null;

  if (!res.ok) {
    const error = new Error(body?.error || `Request failed (${res.status})`);
    error.status = res.status;
    error.details = body?.details;
    throw error;
  }

  return body;
}

export const api = {
  getPublicConfig: () => request("/config"),

  submitEstimate: (payload) =>
    request("/estimate", { method: "POST", body: JSON.stringify(payload) }),

  login: (username, password) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),

  logout: () => request("/auth/logout", { method: "POST" }),

  me: () => request("/auth/me"),

  getAdminConfig: () => request("/admin/config"),

  updateAdminConfig: (config) =>
    request("/admin/config", { method: "PUT", body: JSON.stringify(config) }),

  getLeads: () => request("/admin/leads"),
};
