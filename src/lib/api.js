import axios from "axios";

/**
 * Axios instance for same-origin API calls.
 * No token is sent from the frontend — NextAuth stores the session in an httpOnly
 * cookie, and the browser sends it automatically with every request when
 * withCredentials is true.
 */
export const api = axios.create({
  baseURL: typeof window !== "undefined" ? "" : process.env.NEXTAUTH_URL ?? "",
  withCredentials: true,
});

export default api;
