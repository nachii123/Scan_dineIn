import apiClient from './apiClient';
import { API_ENDPOINTS } from '../config/apiConfig';

export const sendOtp = async (mobile) => {
  try {
    const response = await apiClient.post(API_ENDPOINTS.OTP_SEND, { mobile });
    return response.data;
  } catch (error) {
    if (error.response) throw error.response.data || { message: 'Failed to send OTP' };
    throw { message: 'Backend server is unreachable.' };
  }
};

export const verifyOtp = async (mobile, otp, name) => {
  try {
    const response = await apiClient.post(API_ENDPOINTS.OTP_VERIFY, { mobile, otp, name });
    return response.data;
  } catch (error) {
    if (error.response) throw error.response.data || { message: 'OTP verification failed' };
    throw { message: 'Backend server is unreachable.' };
  }
};

export const login = async (loginIdentifier, password) => {
  const url = `${apiClient.defaults.baseURL}${API_ENDPOINTS.LOGIN}`;
  console.log(`[AuthService] POST -> ${url}`, { loginIdentifier });
  try {
    const response = await apiClient.post(API_ENDPOINTS.LOGIN, {
      loginIdentifier,
      password,
    });
    console.log("Login API Response:", response.data);
    return response.data; // Structure: { status, message, data: { customer, token } }
  } catch (error) {
    if (error.response) {
      console.error("Server Error:", error.response.status, error.response.data);
      throw error.response.data || { message: "Server error occurred" };
    } else if (error.request) {
      console.error("Network Error (CORS or Server Down):", error.request);
      throw { message: "Backend server is unreachable. Check CORS or if the server is running." };
    }
    console.error("Unknown Error:", error.message);
    throw { message: error.message || "An unexpected error occurred." };
  }
};

export const register = async ({ name, mobile, email, password }) => {
  const url = `${apiClient.defaults.baseURL}${API_ENDPOINTS.REGISTER}`;
  console.log(`[AuthService] POST -> ${url}`, { mobile, email });
  try {
    const response = await apiClient.post(API_ENDPOINTS.REGISTER, {
      name,
      mobile,
      email,
      password,
    });
    console.log("Register API Response:", response.data);
    return response.data;
  } catch (error) {
    if (error.response) {
      console.error("Register Server Error:", error.response.status, error.response.data);
      throw error.response.data || { message: "Registration failed" };
    } else if (error.request) {
      console.error("Register Network Error:", error.request);
      throw { message: "Backend server is unreachable. Check CORS or if the server is running." };
    }
    console.error("Register Unknown Error:", error.message);
    throw { message: error.message || "An unexpected error occurred." };
  }
};
