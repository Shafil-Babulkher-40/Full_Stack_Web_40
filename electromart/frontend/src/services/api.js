// All calls to the Express backend live here (Axios)
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

// Adds the login tokens (if any) to every request:
//  - authToken  : normal user login  -> Authorization: Bearer ...
//  - adminToken : demo admin password -> x-admin-token
api.interceptors.request.use((config) => {
  const adminToken = sessionStorage.getItem('adminToken');
  if (adminToken) config.headers['x-admin-token'] = adminToken;
  const authToken = localStorage.getItem('authToken');
  if (authToken) config.headers.Authorization = `Bearer ${authToken}`;
  return config;
});

// Turns any Axios error into a readable message
export const getErrorMessage = (err) => {
  if (err.response && err.response.data && err.response.data.message) return err.response.data.message;
  if (err.request) return 'Cannot reach the server. Is the backend running on port 5000?';
  return err.message || 'Something went wrong';
};

// Products
export const fetchProducts = (params) => api.get('/products', { params }).then((r) => r.data);
export const fetchProduct = (id) => api.get(`/products/${id}`).then((r) => r.data);
export const createProduct = (data) => api.post('/products', data).then((r) => r.data);
export const updateProduct = (id, data) => api.put(`/products/${id}`, data).then((r) => r.data);
export const deleteProduct = (id) => api.delete(`/products/${id}`).then((r) => r.data);

// Orders and contact
export const placeOrder = (data) => api.post('/orders', data).then((r) => r.data);
export const fetchOrders = () => api.get('/orders').then((r) => r.data);
export const sendContact = (data) => api.post('/contact', data).then((r) => r.data);
export const fetchMessages = () => api.get('/contact').then((r) => r.data);

// Admin
export const adminLogin = (password) => api.post('/admin/login', { password }).then((r) => r.data);
export const fetchStats = () => api.get('/admin/stats').then((r) => r.data);
export const fetchUsers = () => api.get('/admin/users').then((r) => r.data);
export const deleteUser = (id) => api.delete(`/admin/users/${id}`).then((r) => r.data);

// Auth (register / login / logout / current user)
export const registerUser = (data) => api.post('/auth/register', data).then((r) => r.data);
export const loginUser = (data) => api.post('/auth/login', data).then((r) => r.data);
export const logoutUser = () => api.post('/auth/logout').then((r) => r.data);
export const fetchMe = () => api.get('/auth/me').then((r) => r.data);

export default api;
