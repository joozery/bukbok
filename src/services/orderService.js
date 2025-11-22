import apiService from './apiService.js';

const orderService = {
  // Create order
  async createOrder(blockCount, amount, x, y, width, height, imageId) {
    try {
      const response = await apiService.post('/orders', {
        blockCount,
        amount,
        x,
        y,
        width,
        height,
        imageId,
      });
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Get all orders (Admin only)
  async getAllOrders() {
    try {
      const response = await apiService.get('/orders/all');
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Get my orders
  async getMyOrders() {
    try {
      const response = await apiService.get('/orders/my-orders');
      return response;
    } catch (error) {
      throw error;
    }
  },
};

export default orderService;