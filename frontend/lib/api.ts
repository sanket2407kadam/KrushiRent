import axios from "axios";

export const api = axios.create({
  baseURL:
    process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15_000,
});

type RetryConfig = {
  _retry?: boolean;
  headers: Record<string, string> & { set?: (name: string, value: string) => void };
  url?: string;
};

const accessKey = "krushirent_access";
const refreshKey = "krushirent_refresh";
let refreshRequest: Promise<string> | null = null;

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = window.sessionStorage.getItem(accessKey);
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error) || !error.config || typeof window === "undefined") {
      return Promise.reject(error);
    }

    const request = error.config as typeof error.config & RetryConfig;
    if (
      error.response?.status !== 401 ||
      request._retry ||
      request.url?.includes("/auth/token/")
    ) {
      return Promise.reject(error);
    }

    const refresh = window.sessionStorage.getItem(refreshKey);
    if (!refresh) {
      return Promise.reject(error);
    }

    request._retry = true;
    try {
      if (!refreshRequest) {
        refreshRequest = axios
          .post(`${api.defaults.baseURL}/auth/token/refresh/`, { refresh })
          .then(({ data }: { data: { access: string; refresh?: string } }) => {
            window.sessionStorage.setItem(accessKey, data.access);
            if (data.refresh) window.sessionStorage.setItem(refreshKey, data.refresh);
            return data.access;
          })
          .finally(() => {
            refreshRequest = null;
          });
      }
      const access = await refreshRequest;
      request.headers.Authorization = `Bearer ${access}`;
      return api(request);
    } catch (refreshError) {
      window.sessionStorage.removeItem(accessKey);
      window.sessionStorage.removeItem(refreshKey);
      window.dispatchEvent(new Event("krushirent:auth-expired"));
      return Promise.reject(refreshError);
    }
  },
);

export function saveAuthTokens(access: string, refresh: string) {
  window.sessionStorage.setItem(accessKey, access);
  window.sessionStorage.setItem(refreshKey, refresh);
}

export function clearAuthTokens() {
  if (typeof window !== "undefined") {
    window.sessionStorage.removeItem(accessKey);
    window.sessionStorage.removeItem(refreshKey);
  }
}

export function hasAuthToken() {
  return typeof window !== "undefined" && Boolean(window.sessionStorage.getItem(accessKey));
}
