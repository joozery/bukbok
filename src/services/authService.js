import apiService from './apiService.js';

const authService = {
  // Register
  async register(email, password, name) {
    try {
      const response = await apiService.post('/auth/register', {
        email,
        password,
        name,
      });

      if (response.success && response.data.token) {
        apiService.setToken(response.data.token);
        localStorage.setItem('bukbok_user', JSON.stringify(response.data.user));
        
        // Set admin flag if user is admin
        if (response.data.user.isAdmin) {
          localStorage.setItem('is_admin', 'true');
        }
      }

      return response;
    } catch (error) {
      throw error;
    }
  },

  // Login
  async login(email, password) {
    try {
      const response = await apiService.post('/auth/login', {
        email,
        password,
      });

      if (response.success && response.data.token) {
        apiService.setToken(response.data.token);
        localStorage.setItem('bukbok_user', JSON.stringify(response.data.user));
        
        // Set admin flag if user is admin
        if (response.data.user.isAdmin) {
          localStorage.setItem('is_admin', 'true');
        }
      }

      return response;
    } catch (error) {
      throw error;
    }
  },

  // Get current user
  async getCurrentUser() {
    try {
      const response = await apiService.get('/auth/me');
      
      if (response.success) {
        localStorage.setItem('bukbok_user', JSON.stringify(response.data.user));
        
        if (response.data.user.isAdmin) {
          localStorage.setItem('is_admin', 'true');
        }
      }

      return response;
    } catch (error) {
      throw error;
    }
  },

  // Logout
  logout() {
    apiService.removeToken();
    localStorage.removeItem('bukbok_user');
    localStorage.removeItem('is_admin');
  },

  // Check if user is logged in
  isAuthenticated() {
    return !!apiService.getToken();
  },

  // Check if user is admin
  isAdmin() {
    return localStorage.getItem('is_admin') === 'true';
  },
};

export default authService;

