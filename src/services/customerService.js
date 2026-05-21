import apiClient from './apiClient';
import { API_ENDPOINTS } from '../config/apiConfig';

/**
 * Fetches customer details by mobile number.
 */
export const getCustomerDetails = async (mobile) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.GET_CUSTOMER(mobile));
    console.log("Get Customer API Response:", response.data);
    return response.data;
  } catch (error) {
    if (error.response) {
      // The server responded with a status (401, 403, 404, 500)
      console.error(`Profile API Server Error [${error.response.status}]:`, error.response.data);
      throw error.response.data;
    } else if (error.request) {
      // The request was made but no response was received (Network/CORS/Firewall)
      console.error("Profile API Network Error:", error.request);
      throw { message: "Backend server is unreachable. Check your Network/Firewall or CORS config." };
    }
    // Something else happened
    console.error("Profile API Unexpected Error:", error.message);
    throw { message: error.message || "An unexpected error occurred." };
  }
};