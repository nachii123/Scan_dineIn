import apiClient from './apiClient';
import { API_ENDPOINTS } from '../config/apiConfig';

/**
 * Fetches the list of all active restaurants.
 */
export const getAllRestaurants = async () => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.GET_RESTAURANTS);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to fetch restaurants" };
  }
};

/**
 * Fetches a single restaurant by its slug.
 */
export const getRestaurantBySlug = async (slug) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.GET_RESTAURANT(slug));
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Restaurant details not found" };
  }
};

/**
 * Fetches the categories for a specific restaurant by its ID.
 */
export const getRestaurantCategories = async (restaurantId) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.GET_CATEGORIES(restaurantId));
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to fetch categories" };
  }
};

/**
 * Fetches the menu items for a specific restaurant and category.
 */
export const getMenuItemsByCategory = async (restaurantId, categoryId) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.GET_MENU_ITEMS(restaurantId, categoryId));
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to fetch menu items" };
  }
};

/**
 * Fetches all tables for the restaurant derived from the auth token.
 * Response: [{ id, tableNumber, floor, capacity, status, active, activeSessionId, pendingOrderCount, qrCode }]
 */
export const getRestaurantTables = async (restaurantId) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.GET_RESTAURANT_TABLES(restaurantId));
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to fetch tables" };
  }
};

/**
 * Fetches table details by tableId + restaurantId.
 * Response: { id, tableNumber, status, active, capacity, floor, restaurantId, qrCode }
 */
export const getTableDetails = async (tableId, restaurantId) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.GET_TABLE_DETAILS(tableId, restaurantId));
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to fetch table details" };
  }
};