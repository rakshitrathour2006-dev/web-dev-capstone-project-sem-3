import type { Role, User } from "./types";

// Same idea as your old utils/auth.js, now typed and with every endpoint helper in one place.
export const API_URL: string = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const FILE_BASE = API_URL.replace(/\/api\/?$/, "");

/** Turns "/uploads/resumes/x.pdf" into a full URL the browser can open. */
export const fileUrl = (path?: string) => (!path ? "" : path.startsWith("http") ? path : FILE_BASE + path);

export function getToken() {
  return localStorage.getItem("token");
}

export function saveAuthSession(data: { token?: string; user?: User }) {
  if (data.token) localStorage.setItem("token", data.token);
  if (data.user) localStorage.setItem("user", JSON.stringify(data.user));
}

export function clearAuthSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

export function getStoredUser(): User | null {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

export function getDashboardPath(role?: Role) {
  if (role === "employer") return "/employer/dashboard";
  if (role === "admin") return "/admin/dashboard";
  return "/candidate/dashboard";
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = {};
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const init: RequestInit = { method, headers };
  if (body instanceof FormData) {
    init.body = body; // the browser sets the multipart boundary itself
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    init.body = JSON.stringify(body);
  }

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, init);
  } catch {
    throw new ApiError("Cannot reach the server. Is the backend running on port 5000?", 0);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // An expired/invalid token on a protected call -> log the user out everywhere
    if (res.status === 401 && token && !path.startsWith("/auth/login")) {
      clearAuthSession();
      window.dispatchEvent(new Event("auth:expired"));
    }
    throw new ApiError(data.message || "Something went wrong", res.status);
  }
  return data as T;
}

export const api = {
  get: <T>(path: string) => request<T>("GET", path),
  post: <T>(path: string, body?: unknown) => request<T>("POST", path, body),
  put: <T>(path: string, body?: unknown) => request<T>("PUT", path, body),
  patch: <T>(path: string, body?: unknown) => request<T>("PATCH", path, body),
  delete: <T>(path: string) => request<T>("DELETE", path),
};

export const errorMessage = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong");

export async function loginUser(input: { email: string; password: string }) {
  const data = await api.post<{ token: string; user: User }>("/auth/login", input);
  saveAuthSession(data);
  return data.user;
}

export async function registerUser(input: { name: string; email: string; password: string; role: Role }) {
  const data = await api.post<{ token: string; user: User }>("/auth/register", input);
  saveAuthSession(data);
  return data.user;
}
