import apiService from './apiService.js';

const adminService = {
  // Grid Configuration
  async getGridConfig() {
    try {
      const response = await apiService.get('/admin/grid-config');
      return response;
    } catch (error) {
      throw error;
    }
  },

  async updateGridConfig(gridWidth, gridHeight, pricePerBlock) {
    try {
      const response = await apiService.put('/admin/grid-config', {
        gridWidth,
        gridHeight,
        pricePerBlock,
      });
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Payment Settings
  async getPaymentSettings() {
    try {
      const response = await apiService.get('/admin/payment-settings');
      return response;
    } catch (error) {
      throw error;
    }
  },

  async updatePaymentSettings(promptpayId) {
    try {
      const response = await apiService.put('/admin/payment-settings', {
        promptpayId,
      });
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Images Management
  async getAllImages() {
    try {
      const response = await apiService.get('/images');
      return response;
    } catch (error) {
      throw error;
    }
  },

  async toggleImageVisibility(imageId) {
    try {
      const response = await apiService.patch(`/images/${imageId}/toggle-visibility`);
      return response;
    } catch (error) {
      throw error;
    }
  },

  async deleteImage(imageId) {
    try {
      const response = await apiService.delete(`/images/${imageId}`);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Orders
  async getAllOrders() {
    try {
      const response = await apiService.get('/orders');
      return response;
    } catch (error) {
      throw error;
    }
  },
};

export default adminService;

