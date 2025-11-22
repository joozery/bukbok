import apiService from './apiService.js';

const imageService = {
  // Upload image
  async uploadImage(file, x, y, width, height, paymentSlip = null) {
    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('x', x);
      formData.append('y', y);
      formData.append('width', width);
      formData.append('height', height);
      
      // Add payment slip if provided
      if (paymentSlip) {
        formData.append('paymentSlip', paymentSlip);
      }

      const response = await apiService.postFile('/images/upload', formData);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Upload base64 image (for cropped images)
  async uploadBase64Image(base64Data, x, y, width, height, paymentSlip = null) {
    try {
      // Convert base64 to blob
      const blob = await (await fetch(base64Data)).blob();
      const file = new File([blob], 'image.png', { type: 'image/png' });

      return await this.uploadImage(file, x, y, width, height, paymentSlip);
    } catch (error) {
      throw error;
    }
  },

  // Get all images (Admin)
  async getAllImages() {
    try {
      const response = await apiService.get('/images');
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Get public images (for main board display)
  async getPublicImages() {
    try {
      // No authentication required for public view
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001/api'}/images/public`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Get public images error:', error);
      return { success: false, data: [] };
    }
  },

  // Toggle image visibility (Admin)
  async toggleVisibility(imageId, isHidden) {
    try {
      const response = await apiService.patch(`/images/${imageId}/visibility`, { isHidden });
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Delete image (Admin)
  async deleteImage(imageId) {
    try {
      const response = await apiService.delete(`/images/${imageId}`);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Approve image (Admin)
  async approveImage(imageId) {
    try {
      const response = await apiService.patch(`/images/${imageId}/approve`, {});
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Reject image (Admin)
  async rejectImage(imageId) {
    try {
      const response = await apiService.patch(`/images/${imageId}/reject`, {});
      return response;
    } catch (error) {
      throw error;
    }
  },
};

export default imageService;
