import api from './axiosInstance';

// ─── Auth ─────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

// ─── Services ─────────────────────────────────────────────────
export const servicesAPI = {
  getAll: (params) => api.get('/services', { params }),    // { category, city, search, page }
  getById: (id) => api.get(`/services/${id}`),
  getMyListings: () => api.get('/services/provider/my-listings'),
  create: (data) => api.post('/services', data),
  update: (id, data) => api.put(`/services/${id}`, data),
  delete: (id) => api.delete(`/services/${id}`),
};

// ─── Bookings ─────────────────────────────────────────────────
export const bookingsAPI = {
  create: (data) => api.post('/bookings', data),
  getMyBookings: () => api.get('/bookings/mine'),
  getProviderBookings: (status) => api.get('/bookings/provider', { params: { status } }),
  updateStatus: (id, data) => api.put(`/bookings/${id}/status`, data),
};

// ─── Admin ────────────────────────────────────────────────────
export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getUsers: (role) => api.get('/admin/users', { params: { role } }),
  toggleUserStatus: (id) => api.put(`/admin/users/${id}/status`),
  getAllBookings: () => api.get('/admin/bookings'),
  removeService: (id) => api.delete(`/admin/services/${id}`),
};
