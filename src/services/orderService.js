import apiClient from './apiClient';
import { API_ENDPOINTS } from '../config/apiConfig';

const STATUS_PRIORITY = ['REJECTED', 'CANCELLED', 'SERVED', 'DELIVERED', 'READY', 'PREPARED', 'ACCEPTED', 'PENDING', 'PLACED'];

const normalizeStatus = (value) => {
  if (!value) return '';
  return String(value).trim().toUpperCase();
};

const getItemStatus = (item) => normalizeStatus(
  item?.status ||
  item?.itemStatus ||
  item?.orderItemStatus ||
  item?.currentStatus
);

const deriveOrderStatusFromItems = (items = []) => {
  const statuses = items.map(getItemStatus).filter(Boolean);
  if (statuses.length === 0) return '';
  return STATUS_PRIORITY.find((status) => statuses.includes(status)) || statuses[0];
};

const normalizeOrder = (order) => {
  if (!order) return order;
  const items = order.items || order.orderItems || order.orderItemResponses || [];
  const status = normalizeStatus(
    order.status ||
    order.orderStatus ||
    order.currentStatus ||
    order.state ||
    deriveOrderStatusFromItems(items)
  );

  return {
    ...order,
    status,
    items: items.map((item) => ({
      ...item,
      status: getItemStatus(item) || status,
      menuItemName: item.menuItemName || item.itemName || item.name,
      unitPrice: item.unitPrice ?? item.price ?? item.basePrice,
      totalPrice: item.totalPrice ?? ((item.unitPrice ?? item.price ?? item.basePrice ?? 0) * (item.quantity || 0)),
    })),
  };
};

const unwrapResponseData = (data) => data?.data ?? data?.orders ?? data?.content ?? data;

const normalizeOrderResponse = (data) => {
  const unwrapped = unwrapResponseData(data);
  return Array.isArray(unwrapped)
    ? unwrapped.map(normalizeOrder)
    : normalizeOrder(unwrapped);
};

export const scanTable = async (restaurantId, tableId, customerCount) => {
  try {
    const response = await apiClient.post(API_ENDPOINTS.SCAN_TABLE, {
      restaurantId,
      tableId,
      customerCount,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to start table session. Please try again.' };
  }
};

export const placeOrder = async (payload) => {
  try {
    const response = await apiClient.post(API_ENDPOINTS.PLACE_ORDER, payload);
    return normalizeOrderResponse(response.data);
  } catch (error) {
    throw error.response?.data || { message: "Failed to place order. Please try again." };
  }
};

export const getOrderDetails = async (orderId) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.GET_ORDER_DETAILS(orderId));
    return normalizeOrderResponse(response.data);
  } catch (error) {
    throw error.response?.data || { message: "Failed to fetch order details." };
  }
};

// Fetch all orders for the logged-in customer filtered by restaurant
export const getMyOrders = async (restaurantId) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.GET_MY_ORDERS(restaurantId));
    return normalizeOrderResponse(response.data);
  } catch (error) {
    throw error.response?.data || { message: "Failed to fetch your orders." };
  }
};

// Session order ID tracking — one array per table session
export const addSessionOrderId = (orderId) => {
  const existing = JSON.parse(localStorage.getItem('sessionOrderIds') || '[]');
  if (!existing.includes(orderId)) {
    existing.push(orderId);
    localStorage.setItem('sessionOrderIds', JSON.stringify(existing));
  }
  localStorage.setItem('lastOrderId', orderId);
};

export const getSessionOrderIds = () => {
  try {
    return JSON.parse(localStorage.getItem('sessionOrderIds') || '[]');
  } catch {
    return [];
  }
};

export const requestBill = async (sessionId, restaurantId) => {
  try {
    const response = await apiClient.post(API_ENDPOINTS.REQUEST_BILL(sessionId, restaurantId));
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to request bill.' };
  }
};

export const clearSessionOrderIds = () => {
  localStorage.removeItem('sessionOrderIds');
  localStorage.removeItem('lastOrderId');
};
