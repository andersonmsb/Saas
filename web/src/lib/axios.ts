import axios from 'axios';

export const api = axios.create({
  baseURL: 'http://localhost:3333',
});

// Interceptor para adicionar o token JWT em todas as requisições
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('@esthify:token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});
