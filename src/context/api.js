import { getDefaultServerUrl } from './serverUrl';

// Dynamic API base URL - reads from localStorage on every call
const getBaseUrl = () => {
  return localStorage.getItem('letswatch_server_url') || getDefaultServerUrl();
};

const api = {
  request: async (endpoint, options = {}) => {
    const token = localStorage.getItem('letswatch_token');
    
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const url = `${getBaseUrl()}/api${endpoint}`;
    
    const response = await fetch(url, {
      ...options,
      headers
    });

    if (!response.ok) {
      if (response.status === 401) {
        localStorage.removeItem('letswatch_token');
        window.location.hash = '#/login';
        throw new Error('Session expired. Please login again.');
      }
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || errorData.error || `Request failed (${response.status})`);
    }

    // Handle 204 No Content
    if (response.status === 204) return null;
    
    const text = await response.text();
    return text ? JSON.parse(text) : null;
  },

  get: (endpoint, options = {}) => api.request(endpoint, { ...options, method: 'GET' }),
  post: (endpoint, body, options = {}) => api.request(endpoint, { ...options, method: 'POST', body: JSON.stringify(body) }),
  put: (endpoint, body, options = {}) => api.request(endpoint, { ...options, method: 'PUT', body: JSON.stringify(body) }),
  delete: (endpoint, options = {}) => api.request(endpoint, { ...options, method: 'DELETE' }),
};

export default api;
