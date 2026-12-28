import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3333/api/v1";

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  withCredentials: true, // Send & receive httpOnly auth cookies
  headers: {
    "Content-Type": "application/json",
  },
});

interface RetryableRequest extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string | null) => void;
  reject: (error: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

apiClient.interceptors.request.use(
  (config) => {
    // Cookie auth is sent automatically via withCredentials: true.
    // Attach Bearer header only if a token is explicitly stored (e.g. non-cookie fallback).
    const token = localStorage.getItem("token");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<{ message?: string }>) => {
    const originalRequest = error.config as RetryableRequest | undefined;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/auth/login") &&
      !originalRequest.url?.includes("/auth/register") &&
      !originalRequest.url?.includes("/auth/refresh")
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            if (originalRequest.headers && token) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
            }
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const storedRefresh = localStorage.getItem("refreshToken");
        const res = await axios.post<{
          data?: {
            accessToken?: string;
            refreshToken?: string;
            tokens?: { accessToken?: string; refreshToken?: string };
          };
          accessToken?: string;
          refreshToken?: string;
        }>(
          `${BASE_URL}/auth/refresh`,
          storedRefresh ? { refreshToken: storedRefresh } : {},
          { withCredentials: true }
        );

        const payload = res.data?.data ?? res.data;
        const newToken =
          (payload as { tokens?: { accessToken?: string } })?.tokens
            ?.accessToken ?? (payload as { accessToken?: string })?.accessToken;
        const newRefresh =
          (payload as { tokens?: { refreshToken?: string } })?.tokens
            ?.refreshToken ??
          (payload as { refreshToken?: string })?.refreshToken;

        if (newToken) {
          localStorage.setItem("token", newToken);
        }
        if (newRefresh) {
          localStorage.setItem("refreshToken", newRefresh);
        }
        processQueue(null, newToken ?? null);
        if (originalRequest.headers && newToken) {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
        }
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        localStorage.removeItem("token");
        localStorage.removeItem("refreshToken");
        return Promise.reject(normalizeApiError(refreshError));
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(normalizeApiError(error));
  }
);

export function unwrapData<T>(responseData: unknown): T {
  if (
    responseData &&
    typeof responseData === "object" &&
    "data" in responseData &&
    (responseData as { data: unknown }).data !== undefined
  ) {
    return (responseData as { data: T }).data;
  }
  return responseData as T;
}

export interface NormalizedApiError {
  status: number;
  message: string;
  original: unknown;
}

export function normalizeApiError(error: unknown): NormalizedApiError {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status ?? 0;
    const data = error.response?.data as
      | { message?: string | string[]; error?: string }
      | undefined;
    const rawMsg = data?.message ?? data?.error;
    const message = Array.isArray(rawMsg)
      ? rawMsg.join(", ")
      : rawMsg || error.message || "Terjadi kesalahan pada server";
    return { status, message, original: error };
  }
  if (error instanceof Error) {
    return { status: 0, message: error.message, original: error };
  }
  return {
    status: 0,
    message: "Terjadi kesalahan yang tidak diketahui",
    original: error,
  };
}

export default apiClient;
