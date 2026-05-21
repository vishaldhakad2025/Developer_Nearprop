
import axios from "axios";

const BASE_URL = "https://api.nearprop.com";

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
});

// Request Interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    console.log(`Request: ${config.method.toUpperCase()} ${config.url}`, {
      headers: { ...config.headers, Authorization: token ? 'Bearer [REDACTED]' : undefined },
      params: config.params,
    });
    return config;
  },
  (error) => {
    console.error("Request error:", error);
    return Promise.reject(error);
  }
);

// Response Interceptor
axiosInstance.interceptors.response.use(
  (response) => {
    
    return response;
  },
  (error) => {
    const errorDetails = {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
    };
    console.error("Response error:", errorDetails);
    if (!error.response) {
      errorDetails.message = "Network error or server unreachable";
    } else if (error.response.status === 401) {
      console.warn("Unauthorized - Logging out...");
      localStorage.removeItem("token");
      window.location.href = "/login";
      errorDetails.message = "Session expired. Redirecting to login.";
    } else if (!error.response.data) {
      errorDetails.message = "No response data received or invalid response format";
    }
    return Promise.reject(errorDetails);
  }
);

export default axiosInstance;
