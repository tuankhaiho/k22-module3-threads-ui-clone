import axios from "axios";

const BASE_URL = "https://threads.f8team.dev";

const api = axios.create({
    baseURL: BASE_URL,
    headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
    },
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("access_token");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error),
);

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
    failedQueue.forEach((prom) => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });
    failedQueue = [];
};

const clearTokensAndRedirect = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    if (window.location.pathname !== "/login") {
        window.location.href = "/login";
    }
};

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        const status = error.response?.status;

        const isAuthEndpoint =
            originalRequest?.url?.includes("/api/auth/login") ||
            originalRequest?.url?.includes("/api/auth/refresh");

        if (status !== 401 || isAuthEndpoint || originalRequest?._retry) {
            return Promise.reject(error);
        }

        const refreshToken = localStorage.getItem("refresh_token");
        if (!refreshToken) {
            clearTokensAndRedirect();
            return Promise.reject(error);
        }

        if (isRefreshing) {
            return new Promise((resolve, reject) => {
                failedQueue.push({ resolve, reject });
            }).then((newToken) => {
                originalRequest.headers.Authorization = `Bearer ${newToken}`;
                return api(originalRequest);
            });
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {
            const res = await axios.post(`${BASE_URL}/api/auth/refresh`, {
                refresh_token: refreshToken,
            });

            const payload = res.data?.data ?? res.data;
            const newAccessToken = payload?.access_token;
            const newRefreshToken = payload?.refresh_token;

            if (!newAccessToken) {
                throw new Error("Không nhận được access_token mới");
            }

            localStorage.setItem("access_token", newAccessToken);
            if (newRefreshToken) {
                localStorage.setItem("refresh_token", newRefreshToken);
            }

            processQueue(null, newAccessToken);
            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
            return api(originalRequest);
        } catch (refreshError) {
            processQueue(refreshError, null);
            clearTokensAndRedirect();
            return Promise.reject(refreshError);
        } finally {
            isRefreshing = false;
        }
    },
);

export const validateEmailApi = async (email, signal) => {
    const res = await api.post(
        "/api/auth/validate/email",
        { email },
        { signal },
    );
    return res.data;
};

export const registerApi = async (payload) => {
    const res = await api.post("/api/auth/register", payload, {
        headers: {
            "x-origin": window.location.origin,
        },
    });
    return res.data;
};

export const verifyEmailApi = async (token) => {
    const res = await api.post("/api/auth/verify-email", { token });
    return res.data;
};

export const loginApi = async (payload) => {
    const res = await api.post("/api/auth/login", payload);
    return res.data;
};

export const getUserInfoApi = async () => {
    const res = await api.get("/api/auth/user");
    return res.data;
};

export const forgotPasswordApi = async (email) => {
    const res = await api.post(
        "/api/auth/forgot-password",
        { email },
        {
            headers: {
                "x-origin": window.location.origin,
            },
        },
    );
    return res.data;
};

export const validateResetTokenApi = async (token) => {
    const res = await api.get("/api/auth/reset-password/validate", {
        params: { token },
    });
    return res.data;
};

export const resetPasswordApi = async (payload) => {
    const res = await api.post("/api/auth/reset-password", payload);
    return res.data;
};

export default api;
