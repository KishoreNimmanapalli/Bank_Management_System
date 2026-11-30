
import axios from "axios";

const BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api/";
const API = axios.create({
    baseURL: BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

export const publicAPI = axios.create({
    baseURL: BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

// Attach access token
API.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("access");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
    failedQueue.forEach((request) => {
        if (error) {
            request.reject(error);
        } else {
            request.resolve(token);
        }
    });

    failedQueue = [];
};

const logout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");

    window.location.replace("/");
};

API.interceptors.response.use(
    (response) => response,

    async (error) => {
        const originalRequest = error.config;

        if (
            error.response?.status !== 401 ||
            !originalRequest ||
            originalRequest._retry ||
            originalRequest.url?.includes("token/")
        ) {
            return Promise.reject(error);
        }

        const refreshToken = localStorage.getItem("refresh");

        if (!refreshToken) {
            logout();
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        if (isRefreshing) {
            return new Promise((resolve, reject) => {
                failedQueue.push({ resolve, reject });
            }).then((newToken) => {
                originalRequest.headers =
                    originalRequest.headers || {};

                originalRequest.headers.Authorization =
                    `Bearer ${newToken}`;

                return API(originalRequest);
            });
        }

        isRefreshing = true;

        try {
            const response = await axios.post(
                `${BASE_URL}token/refresh/`,
                { refresh: refreshToken }
            );

            const newAccessToken = response.data.access;

            if (!newAccessToken) {
                throw new Error("Access token missing.");
            }

            localStorage.setItem("access", newAccessToken);

            processQueue(null, newAccessToken);

            originalRequest.headers =
                originalRequest.headers || {};

            originalRequest.headers.Authorization =
                `Bearer ${newAccessToken}`;

            return API(originalRequest);

        } catch (refreshError) {
            processQueue(refreshError, null);
            logout();

            return Promise.reject(refreshError);

        } finally {
            isRefreshing = false;
        }
    }
);

export default API;
