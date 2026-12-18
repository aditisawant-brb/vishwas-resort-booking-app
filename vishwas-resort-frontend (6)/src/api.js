export const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

// Review media paths come back from the backend as root-relative paths
// (e.g. "/uploads/reviews/xxx.jpg"). Prefix with API_BASE so <img>/<video>
// tags load them from the Spring Boot server, not the frontend's own origin.
export const mediaUrl = (path) => (path?.startsWith("http") ? path : `${API_BASE}${path}`);

const VIDEO_EXTENSIONS = [".mp4", ".webm", ".mov"];
export const isVideoPath = (path) => VIDEO_EXTENSIONS.some((ext) => path?.toLowerCase().endsWith(ext));

export const getToken = () => localStorage.getItem("token");
export const getAdminToken = () => localStorage.getItem("adminToken");

export async function api(path, options = {}) {
  const { admin, ...fetchOptions } = options;
  const headers = { ...(fetchOptions.headers || {}) };
  // Admin pages pass { admin: true } so their calls carry the admin's own
  // session token (adminToken) instead of a guest's (token) - these are
  // two separate login sessions and must never be mixed. As a safety net,
  // any call to an /api/admin/** path is also treated as an admin call even
  // if the { admin: true } flag was left off by mistake.
  const useAdminToken = admin === true || path.startsWith("/api/admin") || path.startsWith("/api/auth/admin");
  const token = useAdminToken ? getAdminToken() : getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (fetchOptions.body && !(fetchOptions.body instanceof FormData)) headers["Content-Type"] = "application/json";
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, { ...fetchOptions, headers });
  } catch {
    throw new Error("Cannot reach the API at " + API_BASE + ". Start the backend and try again.");
  }
  const text = await response.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = { message: text || "The server returned an invalid response." }; }
  if (!response.ok) {
    // Always fold the HTTP status into the error message (even when the
    // backend already sent a human-readable one) so callers that check for
    // e.g. "401"/"403" substrings - like the admin pages bouncing back to
    // /admin/login on an expired session - keep working.
    const baseMessage = data?.message || `Request failed`;
    throw new Error(`${baseMessage} (${response.status})`);
  }
  return data;
}

export async function logout() {
  try { await api("/api/auth/logout", { method: "POST" }); } finally { localStorage.removeItem("token"); localStorage.removeItem("bookingId"); }
}
