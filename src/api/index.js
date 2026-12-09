// API layer: HTTP client, auth session and error shape. Import from "@/api".
import axios from "axios";

// ---------------------------------------------------------------------------
// Config (from .env)
// ---------------------------------------------------------------------------

export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "").trim().replace(/\/+$/, "");

if (!API_BASE_URL) {
    console.error("[api] NEXT_PUBLIC_API_URL is not set in .env");
}

const API_TIMEOUT_MS = 15000;
const AUTH_ROUTE = /^(auth\/(login|verify-otp|resend-otp|refresh-token)|trade\/(login|register)(\/verify-otp)?)\b/;

// ---------------------------------------------------------------------------
// Errors: one shape for every failed request (message / status / code / data)
// ---------------------------------------------------------------------------

export class ApiError extends Error {
    constructor(message, status = 500, data = null, code = null) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.code = code || data?.code || "UNKNOWN_ERROR";
        this.data = data;
    }
}

function toApiError(error) {
    if (error instanceof ApiError) return error;
    const status = error.response?.status ?? (error.code === "ECONNABORTED" ? 408 : 0);
    const data = error.response?.data ?? null;
    const message = data?.message || (status ? `Request failed with status ${status}` : "Network error. Please check your connection.");
    return new ApiError(message, status, data);
}

// ---------------------------------------------------------------------------
// Session: auth token storage shared with store/authStore
// ---------------------------------------------------------------------------

export const AUTH_STORAGE_KEY = "trade-auth";

const AUTH_COOKIE_NAME = "TB_AUTH";
const ROLE_COOKIE_NAME = "TB_ROLE";
const LEGACY_STORAGE_KEY = "auth-storage";
const AUTH_COOKIE_MAX_AGE = 60 * 60 * 24 * 30;
const EXPIRED = "expires=Thu, 01 Jan 1970 00:00:00 GMT";

const sessionHandlers = {
    getToken: () => null,
    setToken: () => {},
    clear: () => {},
};

// Called once by store/authStore so the API layer can read/update the token without importing the store.
export function configureSession(handlers = {}) {
    Object.assign(sessionHandlers, handlers);
}

function getCookie(name) {
    if (typeof document === "undefined") return null;
    const parts = `; ${document.cookie}`.split(`; ${name}=`);
    return parts.length === 2 ? parts.pop().split(";").shift() : null;
}

export function setAuthCookie(token) {
    if (typeof document === "undefined" || !token) return;
    document.cookie = `${AUTH_COOKIE_NAME}=${token}; path=/; max-age=${AUTH_COOKIE_MAX_AGE}; SameSite=Lax;`;
}

export function clearAuthCookies() {
    if (typeof document === "undefined") return;
    document.cookie = `${AUTH_COOKIE_NAME}=; path=/; ${EXPIRED}; SameSite=Lax;`;
    document.cookie = `${ROLE_COOKIE_NAME}=; path=/; ${EXPIRED}; SameSite=Lax;`;
}

// Store first, then the persisted localStorage copy, then the cookie.
function getSessionToken() {
    if (typeof window === "undefined") return null;

    let token = sessionHandlers.getToken();
    if (!token) {
        try {
            const raw = localStorage.getItem(AUTH_STORAGE_KEY);
            if (raw) token = JSON.parse(raw)?.state?.token || null;
        } catch {
            // Storage can be blocked (private mode); fall back to the cookie.
        }
    }
    return token || getCookie(AUTH_COOKIE_NAME);
}

function updateSessionToken(token) {
    setAuthCookie(token);
    try {
        sessionHandlers.setToken(token);
    } catch {
        // The cookie is already updated; the store picks it up on next read.
    }
}

function clearSession() {
    if (typeof window === "undefined") return;
    clearAuthCookies();
    try {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
        // Storage can be blocked (private mode).
    }
    try {
        sessionHandlers.clear();
    } catch (e) {
        console.error("Failed to reset auth state:", e);
    }
}

// ---------------------------------------------------------------------------
// Client: adds the auth header, refreshes the token once on 401, rejects with ApiError
// ---------------------------------------------------------------------------

export const apiClient = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
    timeout: API_TIMEOUT_MS,
    headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
    },
});

let refreshPromise = null;

// Concurrent 401s share one refresh request.
function refreshAccessToken() {
    if (!refreshPromise) {
        refreshPromise = axios
            .post(`${API_BASE_URL}/auth/refresh-token`, {}, { withCredentials: true })
            .then((res) => res.data?.token || res.data?.data?.token || null)
            .finally(() => {
                refreshPromise = null;
            });
    }
    return refreshPromise;
}

function isAuthRoute(url = "") {
    const path = String(url).replace(API_BASE_URL, "").split("?")[0].replace(/^\/+/, "");
    return AUTH_ROUTE.test(path);
}

apiClient.interceptors.request.use((config) => {
    const token = getSessionToken();
    if (token && !config.headers?.Authorization) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

apiClient.interceptors.response.use(
    (response) => {
        if (response.data?.success === false) {
            return Promise.reject(new ApiError(response.data.message || "Request failed", response.status, response.data));
        }
        return response;
    },
    async (error) => {
        const request = error.config;

        if (error.response?.status === 401 && request && !isAuthRoute(request.url) && typeof window !== "undefined") {
            if (!request._retry) {
                request._retry = true;
                try {
                    const newToken = await refreshAccessToken();
                    if (newToken) {
                        updateSessionToken(newToken);
                        request.headers.Authorization = `Bearer ${newToken}`;
                        return apiClient(request);
                    }
                } catch {
                    // Refresh failed: the session is cleared below.
                }
            }
            clearSession();
        }

        if (!request?.silent && error.response?.status >= 500) {
            console.error(`[api] ${request?.method?.toUpperCase()} ${request?.url} failed with ${error.response.status}`);
        }

        return Promise.reject(toApiError(error));
    }
);

// Shorthands that resolve to the response body (what every service needs).
const body = (request) => request.then((res) => res.data);

export const api = {
    get: (url, config) => body(apiClient.get(url, config)),
    post: (url, data, config) => body(apiClient.post(url, data, config)),
    put: (url, data, config) => body(apiClient.put(url, data, config)),
    patch: (url, data, config) => body(apiClient.patch(url, data, config)),
    delete: (url, config) => body(apiClient.delete(url, config)),
};
