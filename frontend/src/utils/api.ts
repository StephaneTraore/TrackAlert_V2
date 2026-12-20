import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5010/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour ajouter le token à chaque requête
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

// Routes pour lesquelles un 401 ne doit jamais déclencher de rafraîchissement :
// - connexion : le 401 signifie "identifiants incorrects"
// - refresh-token : sinon son propre échec relance un rafraîchissement à l'infini
const NO_REFRESH_URLS = ['/auth/login', '/auth/police/login', '/auth/refresh-token'];

// Intercepteur pour gérer les erreurs et le rafraîchissement du token
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    const skipRefresh = NO_REFRESH_URLS.includes(originalRequest?.url);

    // Si l'erreur est 401 (non autorisé) et que la requête peut être rejouée après rafraîchissement
    if (error.response?.status === 401 && !skipRefresh && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Tenter de rafraîchir le token
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) {
          throw error;
        }
        const response = await api.post('/auth/refresh-token', { refreshToken });
        const { token } = response.data;

        // Mettre à jour le token dans le localStorage
        localStorage.setItem('token', token);

        // Mettre à jour le header de la requête originale
        originalRequest.headers.Authorization = `Bearer ${token}`;

        // Réessayer la requête originale
        return api(originalRequest);
      } catch (refreshError) {
        // Si le rafraîchissement échoue, déconnecter l'utilisateur
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('userData');
        window.location.href = ['/police/admin', '/police/dashboard/readonly'].includes(window.location.pathname)
          ? '/auth/admin/login'
          : '/auth/police/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;