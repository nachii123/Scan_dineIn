import axios from 'axios';
import { BASE_URL } from '../config/apiConfig';

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'accept': '*/*',
  },
});

// Request Interceptor: Attach JWT token to every request
apiClient.interceptors.request.use(
  (config) => {
    const fullUrl = `${config.baseURL}${config.url}`;
    console.log(`Axios: Request [${config.method.toUpperCase()}] -> ${fullUrl}`);
    
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle global errors like token expiration
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("Axios: Response Error Details:", error);
    if (error.response?.status === 401) {
      // Unauthorized: Clear local storage and redirect to login
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login'; 
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;