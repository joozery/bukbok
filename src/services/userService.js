import apiService from './apiService.js';

const userService = {
  // Get all admins
  async getAllAdmins() {
    try {
      const response = await apiService.get('/admins');
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Create new admin
  async createAdmin(email, password, name) {
    try {
      const response = await apiService.post('/admins', {
        email,
        password,
        name,
      });
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Delete admin
  async deleteAdmin(adminId) {
    try {
      const response = await apiService.delete(`/admins/${adminId}`);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Remove admin privilege
  async removeAdminPrivilege(adminId) {
    try {
      const response = await apiService.patch(`/admins/${adminId}/remove-privilege`);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Get all users
  async getAllUsers() {
    try {
      const response = await apiService.get('/users');
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Delete user
  async deleteUser(userId) {
    try {
      const response = await apiService.delete(`/users/${userId}`);
      return response;
    } catch (error) {
      throw error;
    }
  },
};

export default userService;

