// API Service - HTTP Request Helper
class ApiService {
  constructor() {
    this.baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  }

  // Get auth token from localStorage
  getToken() {
    return localStorage.getItem('bukbok_token');
  }

  // Set auth token
  setToken(token) {
    localStorage.setItem('bukbok_token', token);
  }

  // Remove auth token
  removeToken() {
    localStorage.removeItem('bukbok_token');
  }

  // Get headers with auth token
  getHeaders(hasFile = false) {
    const headers = {};
    
    if (!hasFile) {
      headers['Content-Type'] = 'application/json';
    }
    
    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    return headers;
  }

  // Generic request method
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      ...options,
      headers: {
        ...this.getHeaders(options.hasFile),
        ...options.headers,
      },
    };

    if (options.hasFile) {
      delete config.headers['Content-Type'];
    }

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'เกิดข้อผิดพลาด');
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // GET request
  async get(endpoint) {
    return this.request(endpoint, {
      method: 'GET',
    });
  }

  // POST request
  async post(endpoint, data) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // POST with file upload
  async postFile(endpoint, formData) {
    return this.request(endpoint, {
      method: 'POST',
      body: formData,
      hasFile: true,
    });
  }

  // PUT request
  async put(endpoint, data) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // PATCH request
  async patch(endpoint, data) {
    return this.request(endpoint, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  // DELETE request
  async delete(endpoint) {
    return this.request(endpoint, {
      method: 'DELETE',
    });
  }
}

export default new ApiService();

