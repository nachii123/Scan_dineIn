import apiClient from './apiClient';
import { API_ENDPOINTS } from '../config/apiConfig';

export const addToCart = async ({ sessionId, restaurantId, menuItemId, quantity }) => {
  const response = await apiClient.post(API_ENDPOINTS.CART_ADD, {
    sessionId,
    restaurantId,
    menuItemId,
    quantity,
  });
  return response.data;
};

export const getCartBySession = async (sessionId, restaurantId) => {
  const response = await apiClient.get(API_ENDPOINTS.CART_GET_SESSION(sessionId, restaurantId));
  return response.data;
};

export const getCartByRestaurant = async (restaurantId) => {
  const response = await apiClient.get(API_ENDPOINTS.CART_GET_RESTAURANT(restaurantId));
  return response.data;
};

export const updateCartItem = async (cartItemId, quantity) => {
  const response = await apiClient.put(API_ENDPOINTS.CART_UPDATE_ITEM(cartItemId), { quantity });
  return response.data;
};

export const removeCartItem = async (cartItemId) => {
  const response = await apiClient.delete(API_ENDPOINTS.CART_REMOVE_ITEM(cartItemId));
  return response.data;
};

export const clearCart = async (sessionId, restaurantId) => {
  const response = await apiClient.delete(API_ENDPOINTS.CART_CLEAR(sessionId, restaurantId));
  return response.data;
};

// Transform backend cart response into the local cart map format:
// { [menuItemId]: { id, cartItemId, name, quantity, basePrice, imageUrl } }
export const normalizeCartResponse = (data) => {
  const items = Array.isArray(data) ? data : (data?.items || []);
  const cart = {};
  items.forEach((item) => {
    const menuItemId = item.menuItemId;
    if (!menuItemId) return;
    cart[menuItemId] = {
      id: menuItemId,
      cartItemId: item.id ?? item.cartItemId,
      name: item.menuItemName ?? item.name,
      quantity: item.quantity,
      basePrice: item.unitPrice ?? item.basePrice ?? item.price ?? 0,
      imageUrl: item.imageUrl ?? null,
    };
  });
  return cart;
};
