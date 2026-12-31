import axios from "axios";
import { API_BASE_URL } from "../api";
import { toast } from "react-toastify";

const axiosInstance = axios.create({
    baseURL: API_BASE_URL,
});

const getRefreshToken = () => localStorage.getItem("refresh_token");
const logoutUser = () => {
    localStorage.clear();

    window.location.replace("/login");
};


axiosInstance.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("access_token");
        console.log("config is ", config);

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

let isRefreshing = false;
let failedQueue = [];
const processQueue = (error, token = null) => {
    failedQueue.forEach((prom) => {
        error ? prom.reject(error) : prom.resolve(token);
    });
    failedQueue = [];
};

const refreshAccessToken = async () => {
    const refreshToken = getRefreshToken();

    if (!refreshToken) {
        toast.error("Session expired. Please login again.");
        logoutUser();
        return null;
    }

    try {
        const fd = new FormData();
        fd.append("refresh_token", refreshToken);

        const res = await axios.post(
            `${API_BASE_URL}refresh_token`,
            fd
        );

        const responseData = res.data;

        if (responseData.status !== "success") {
            toast.error(
                responseData.message || "Session expired. Please login again."
            );
            logoutUser();
            return null;
        }

        const data = responseData.data;

        const accessToken = data.access_token;
        const newRefreshToken = data.refresh_token;

        localStorage.setItem("access_token", accessToken);
        localStorage.setItem("refresh_token", newRefreshToken);
        localStorage.setItem("user_id", data.user_id);
        localStorage.setItem("user_role", data.user_role);
        localStorage.setItem("user_name", data.user_name);

        return accessToken;

    } catch (error) {
        console.error("Refresh token error:", error);

        toast.error(
            error.response?.data?.message || "Session expired. Please login again."
        );

        // logoutUser();
        return null;
    }
};
axiosInstance.interceptors.response.use(

    (response) => {
        console.log("Response is ", response);

        const originalRequest = response.config;

        const isTokenError =
            response.data?.status === "token_error"
        if (isTokenError && !originalRequest._retry) {
            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                }).then((token) => {
                    originalRequest.headers.Authorization = `Bearer ${token}`;
                    return axiosInstance(originalRequest);
                });
            }

            originalRequest._retry = true;
            isRefreshing = true;

            return refreshAccessToken()
                .then((newToken) => {
                    if (!newToken) return Promise.reject("Token refresh failed");

                    axiosInstance.defaults.headers.Authorization = `Bearer ${newToken}`;

                    processQueue(null, newToken);

                    originalRequest.headers.Authorization = `Bearer ${newToken}`;
                    return axiosInstance(originalRequest);
                })
                .catch((err) => {
                    processQueue(err, null);
                    return Promise.reject(err);
                })
                .finally(() => {
                    isRefreshing = false;
                });
        }

        return response;


    },
    (error) => {
        return Promise.reject(error);
    }
);

export default axiosInstance;


