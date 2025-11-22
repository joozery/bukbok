// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const API_ENDPOINTS = {
  // Auth
  register: `${API_BASE_URL}/auth/register`,
  login: `${API_BASE_URL}/auth/login`,
  me: `${API_BASE_URL}/auth/me`,

  // Images
  images: `${API_BASE_URL}/images`,
  uploadImage: `${API_BASE_URL}/images/upload`,
  toggleImageVisibility: (id) => `${API_BASE_URL}/images/${id}/toggle-visibility`,
  deleteImage: (id) => `${API_BASE_URL}/images/${id}`,

  // Orders
  orders: `${API_BASE_URL}/orders`,
  myOrders: `${API_BASE_URL}/orders/my-orders`,

  // Admin
  gridConfig: `${API_BASE_URL}/admin/grid-config`,
  paymentSettings: `${API_BASE_URL}/admin/payment-settings`,
};

export default API_BASE_URL;

