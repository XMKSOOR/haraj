import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { 
  LoginData, 
  RegisterData, 
  UpdateProfileData, 
  AuthResponse, 
  ProfileResponse 
} from '../types/auth';

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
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

// Response interceptor to handle errors
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: async (email: string, password: string): Promise<AuthResponse> => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },

  register: async (userData: RegisterData): Promise<AuthResponse> => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  getProfile: async (): Promise<ProfileResponse> => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  updateProfile: async (data: UpdateProfileData): Promise<ProfileResponse> => {
    const response = await api.put('/auth/profile', data);
    return response.data;
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout');
  },
};

// Products API
export const productsAPI = {
  getProducts: async (params?: any) => {
    const response = await api.get('/products', { params });
    return response.data;
  },

  getProduct: async (id: string) => {
    const response = await api.get(`/products/${id}`);
    return response.data;
  },

  createProduct: async (productData: any) => {
    const response = await api.post('/products', productData);
    return response.data;
  },

  updateProduct: async (id: string, productData: any) => {
    const response = await api.put(`/products/${id}`, productData);
    return response.data;
  },

  deleteProduct: async (id: string) => {
    const response = await api.delete(`/products/${id}`);
    return response.data;
  },

  toggleFavorite: async (id: string) => {
    const response = await api.post(`/products/${id}/favorite`);
    return response.data;
  },

  uploadImages: async (id: string, images: File[]) => {
    const formData = new FormData();
    images.forEach((image) => {
      formData.append('images', image);
    });
    
    const response = await api.post(`/products/${id}/images`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};

// Categories API
export const categoriesAPI = {
  getCategories: async () => {
    const response = await api.get('/categories');
    return response.data;
  },

  getCategoryTree: async () => {
    const response = await api.get('/categories/tree');
    return response.data;
  },

  getCategory: async (id: string) => {
    const response = await api.get(`/categories/${id}`);
    return response.data;
  },

  getCategoryBySlug: async (slug: string) => {
    const response = await api.get(`/categories/slug/${slug}`);
    return response.data;
  },

  getCategoryProducts: async (id: string, params?: any) => {
    const response = await api.get(`/categories/${id}/products`, { params });
    return response.data;
  },
};

// Search API
export const searchAPI = {
  search: async (params: any) => {
    const response = await api.get('/search', { params });
    return response.data;
  },

  getSuggestions: async (query: string) => {
    const response = await api.get('/search/suggestions', { 
      params: { q: query } 
    });
    return response.data;
  },

  getAutocomplete: async (query: string) => {
    const response = await api.get('/search/autocomplete', { 
      params: { q: query } 
    });
    return response.data;
  },

  getFilters: async (params?: any) => {
    const response = await api.get('/search/filters', { params });
    return response.data;
  },
};

// Users API
export const usersAPI = {
  getUserProfile: async (id: string) => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  getUserProducts: async (id: string, params?: any) => {
    const response = await api.get(`/users/${id}/products`, { params });
    return response.data;
  },

  getMyProducts: async (params?: any) => {
    const response = await api.get('/users/products', { params });
    return response.data;
  },

  getFavorites: async (params?: any) => {
    const response = await api.get('/users/favorites', { params });
    return response.data;
  },
};

// Health check
export const healthAPI = {
  check: async () => {
    const response = await api.get('/health');
    return response.data;
  },
};

export default api;

