import axios from "axios";
axios.defaults.withCredentials = true;
axios.defaults.baseURL = process.env.NODE_ENV === "development" ? "http://172.16.3.164:8088/api" : "/api";
axios.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export const staticUrl = "/welcome";

// axios.interceptors.response.use(
//     (response) => {
//         return response;
//     },
//     (error) => {
//         if (error.response.status === 401) {
//             localStorage.removeItem("token");
//             window.location.href = "/";
//         }
//         return Promise.reject(error);
//     }
// );