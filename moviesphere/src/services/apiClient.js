/**
 * apiClient.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Axios instance pre-configured for the MovieSphere backend.
 *
 * Every service module imports THIS file — not raw fetch / axios.
 * This gives us a single place to:
 *   • Set the base URL from an env variable
 *   • Attach the JWT Authorization header automatically
 *   • Refresh the access token on 401 (token rotation)
 *   • Normalise backend envelope { success, data, meta, message }
 *   • Convert errors to a predictable shape for Redux thunks
 */

import axios from 'axios';

// ─── Base URL ─────────────────────────────────────────────────────────────────
// Set REACT_APP_API_URL in your .env file:
//   REACT_APP_API_URL=http://localhost:5000/api
const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// ─── Create instance ──────────────────────────────────────────────────────────
const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  withCredentials: true,           // send/receive httpOnly cookies (refresh token)
  headers: { 'Content-Type': 'application/json' },
});

// ─── Request interceptor — attach JWT ─────────────────────────────────────────
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Flag to prevent multiple simultaneous refresh calls ─────────────────────
let isRefreshing = false;
let waitQueue = [];    // requests waiting for new token

const processQueue = (error, token = null) => {
  waitQueue.forEach(({ resolve, reject }) =>
    error ? reject(error) : resolve(token)
  );
  waitQueue = [];
};

// ─── Response interceptor — unwrap envelope + token rotation ─────────────────
apiClient.interceptors.response.use(
  // SUCCESS: unwrap the backend envelope and pass { data, meta, message }
  (response) => {
    const { data: envelope } = response;
    // Backend always returns { success, message, data?, meta? }
    return {
      data: envelope.data ?? null,
      meta: envelope.meta ?? null,
      message: envelope.message ?? '',
      success: envelope.success,
      // Keep raw response accessible for edge cases
      _raw: response,
    };
  },

  // ERROR: attempt token refresh on 401, then retry; otherwise normalise error
  async (error) => {
    const originalRequest = error.config;

    // If 401 and we haven't retried this request yet
    if (error.response?.status === 401 && !originalRequest._retried) {
      originalRequest._retried = true;

      // If a refresh is already in progress, queue this request
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          waitQueue.push({ resolve, reject });
        })
          .then((newToken) => {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(normaliseError(err)));
      }

      isRefreshing = true;

      try {
        // Call the refresh endpoint (refresh token is in httpOnly cookie)
        const { data: refreshData } = await axios.post(
          `${BASE_URL}/auth/refresh`,
          {},
          { withCredentials: true }
        );
        const newToken = refreshData?.data?.accessToken;
        if (!newToken) throw new Error('No access token returned');

        localStorage.setItem('accessToken', newToken);
        apiClient.defaults.headers.Authorization = `Bearer ${newToken}`;
        processQueue(null, newToken);

        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        localStorage.removeItem('accessToken');
        // Dispatch a custom event so the app can redirect to login
        window.dispatchEvent(new CustomEvent('auth:logout'));
        return Promise.reject(normaliseError(refreshError));
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(normaliseError(error));
  }
);

// ─── Error normaliser ─────────────────────────────────────────────────────────
/**
 * Converts an Axios error into a plain JS Error with a predictable .message
 * that can be safely stored in Redux state (no circular refs, no non-serializables).
 */
const normaliseError = (error) => {
  if (error?.response) {
    // Backend returned a response with an error status
    const msg =
      error.response.data?.message ||
      error.response.data?.error ||
      `Request failed with status ${error.response.status}`;
    const err = new Error(msg);
    err.status = error.response.status;
    return err;
  }

  if (error?.request) {
    // Request was made but no response received (network error / timeout)
    return new Error(
      'Unable to reach the server. Please check your internet connection.'
    );
  }

  // Request setup error
  return error instanceof Error ? error : new Error(String(error));
};

export default apiClient;
