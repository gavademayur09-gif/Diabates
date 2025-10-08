const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  // Helper method to get auth headers
  getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` })
    };
  }

  // Helper method to handle API responses
  async handleResponse(response) {
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }
    return response.json();
  }

  // Authentication endpoints
  async login(email, password) {
    const response = await fetch(`${this.baseURL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });
    
    const data = await this.handleResponse(response);
    
    // Store token and user data
    if (data.token) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
    }
    
    return data;
  }

  async register(userData) {
    const response = await fetch(`${this.baseURL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(userData)
    });
    
    const data = await this.handleResponse(response);
    
    // Store token and user data
    if (data.token) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
    }
    
    return data;
  }

  async logout() {
    try {
      await fetch(`${this.baseURL}/auth/logout`, {
        method: 'POST',
        headers: this.getAuthHeaders()
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear local storage
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  }

  async getCurrentUser() {
    const response = await fetch(`${this.baseURL}/auth/me`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  // Patient endpoints
  async getPatients(page = 1, limit = 10, search = '', filters = {}) {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...(search && { search }),
      ...filters
    });

    const response = await fetch(`${this.baseURL}/patients?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getPatient(id) {
    const response = await fetch(`${this.baseURL}/patients/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async createPatient(patientData) {
    const response = await fetch(`${this.baseURL}/patients`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(patientData)
    });
    return this.handleResponse(response);
  }

  async updatePatient(id, patientData) {
    const response = await fetch(`${this.baseURL}/patients/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(patientData)
    });
    return this.handleResponse(response);
  }

  async addPatientNote(id, noteContent) {
    const response = await fetch(`${this.baseURL}/patients/${id}/notes`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ content: noteContent })
    });
    return this.handleResponse(response);
  }

  // Health Report endpoints
  async getHealthReports(page = 1, limit = 10, filters = {}) {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...filters
    });

    const response = await fetch(`${this.baseURL}/health-reports?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getHealthReport(id) {
    const response = await fetch(`${this.baseURL}/health-reports/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async uploadHealthReport(formData) {
    const response = await fetch(`${this.baseURL}/health-reports/upload`, {
      method: 'POST',
      headers: {
        ...this.getAuthHeaders(),
        // Remove Content-Type for multipart/form-data
        'Content-Type': undefined
      },
      body: formData
    });
    return this.handleResponse(response);
  }

  async analyzeHealthReport(id) {
    const response = await fetch(`${this.baseURL}/health-reports/${id}/analyze`, {
      method: 'POST',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async addHealthReportNote(id, noteContent) {
    const response = await fetch(`${this.baseURL}/health-reports/${id}/notes`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ content: noteContent })
    });
    return this.handleResponse(response);
  }

  // Diabetes Data endpoints
  async getDiabetesData(page = 1, limit = 10, filters = {}) {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...filters
    });

    const response = await fetch(`${this.baseURL}/diabetes?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getDiabetesDataById(id) {
    const response = await fetch(`${this.baseURL}/diabetes/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async createDiabetesData(diabetesData) {
    const response = await fetch(`${this.baseURL}/diabetes`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(diabetesData)
    });
    return this.handleResponse(response);
  }

  async updateDiabetesData(id, diabetesData) {
    const response = await fetch(`${this.baseURL}/diabetes/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(diabetesData)
    });
    return this.handleResponse(response);
  }

  async analyzeDiabetesData(id) {
    const response = await fetch(`${this.baseURL}/diabetes/${id}/analyze`, {
      method: 'POST',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async addDiabetesDataNote(id, noteContent) {
    const response = await fetch(`${this.baseURL}/diabetes/${id}/notes`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ content: noteContent })
    });
    return this.handleResponse(response);
  }

  async checkDiabetesDataset() {
    const response = await fetch(`${this.baseURL}/diabetes/check-dataset`, {
      method: 'POST',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getDiabetesStatistics() {
    const response = await fetch(`${this.baseURL}/diabetes/statistics/summary`, {
      headers: this.getAuthHeaders()
      });
    return this.handleResponse(response);
  }

  // User endpoints
  async updateProfile(profileData) {
    const response = await fetch(`${this.baseURL}/users/profile/me`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(profileData)
    });
    return this.handleResponse(response);
  }

  async changePassword(currentPassword, newPassword) {
    const response = await fetch(`${this.baseURL}/users/profile/me/password`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({
        currentPassword,
        newPassword
      })
    });
    return this.handleResponse(response);
  }

  // Utility methods
  isAuthenticated() {
    return !!localStorage.getItem('token');
  }

  getStoredUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  getStoredToken() {
    return localStorage.getItem('token');
  }

  // Check if token is expired
  isTokenExpired() {
    const token = this.getStoredToken();
    if (!token) return true;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000 < Date.now();
    } catch (error) {
      return true;
    }
  }

  // Refresh token if needed
  async refreshTokenIfNeeded() {
    if (this.isTokenExpired()) {
      try {
        const response = await fetch(`${this.baseURL}/auth/refresh`, {
          method: 'POST',
          headers: this.getAuthHeaders()
        });
        
        if (response.ok) {
          const data = await response.json();
          localStorage.setItem('token', data.token);
          return true;
        } else {
          this.logout();
          return false;
        }
      } catch (error) {
        this.logout();
        return false;
      }
    }
    return true;
  }
}

// Create and export a singleton instance
const apiService = new ApiService();
export default apiService;
