import axios from 'axios';

// API URL from environment
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

// Check if we should use dynamic host-based API URL
const USE_DYNAMIC_HOST = process.env.NEXT_PUBLIC_USE_DYNAMIC_HOST === 'true';

// Get the base URL
function getBaseURL(): string {
    if (typeof window === 'undefined') {
        return API_BASE_URL;
    }

    if (!USE_DYNAMIC_HOST) {
        return API_BASE_URL;
    }

    // Dynamic: use current hostname for multi-tenant support
    const hostname = window.location.hostname;
    const protocol = window.location.protocol;
    const apiPath = process.env.NEXT_PUBLIC_API_PATH || '/api/v1';

    // Use port 8000 for localhost, otherwise use default port (nginx proxy)
    if (hostname.includes('localhost')) {
        return `${protocol}//${hostname}:8000${apiPath}`;
    }

    return `${protocol}//${hostname}${apiPath}`;
}

let BASE_URL = getBaseURL();

export const apiClient = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request Interceptor: Dynamic BaseURL & Headers
apiClient.interceptors.request.use((config) => {
    // Update baseURL dynamically for each request (supports multi-tenant)
    config.baseURL = getBaseURL();
    return config;
}, (error) => {
    return Promise.reject(error);
});

// Response Interceptor: Global Error Handling
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        // Check for 404/403 related to tenant not found
        if (error.response?.status === 404) {
            console.error("Resource or Tenant not found");
        }
        return Promise.reject(error);
    }
);
