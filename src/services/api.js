import axios from 'axios';

const KC_URL = 'https://id.tif.uin-suska.ac.id';
const URL_API = 'https://api.tif.uin-suska.ac.id';
const BASE_URL = '/setoran-dev/v1';

// Create API instances
export const keycloakApi = axios.create({
  baseURL: KC_URL,
});

export const api = axios.create({
  baseURL: `${URL_API}${BASE_URL}`,
});

// Interceptor to add Bearer token to API requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor to handle 401 Unauthorized (Token expired)
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response && error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem('refresh_token');
        if (!refreshToken) throw new Error('No refresh token');

        // Request new token using refresh token
        const response = await keycloakApi.post(
          '/realms/dev/protocol/openid-connect/token',
          new URLSearchParams({
            client_id: 'setoran-mobile-dev',
            client_secret: 'aqJp3xnXKudgC7RMOshEQP7ZoVKWzoSl',
            grant_type: 'refresh_token',
            refresh_token: refreshToken,
          }).toString(),
          {
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded',
            },
          }
        );

        const newAccessToken = response.data.access_token;
        const newRefreshToken = response.data.refresh_token;

        localStorage.setItem('token', newAccessToken);
        localStorage.setItem('refresh_token', newRefreshToken);

        api.defaults.headers.common['Authorization'] = `Bearer ${newAccessToken}`;
        originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;

        return api(originalRequest);
      } catch (refreshError) {
        // If refresh fails, logout user
        console.error('Refresh token failed:', refreshError);
        localStorage.removeItem('token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('id_token');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);
