import api from './api';

export const authService = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
};

export const symptomService = {
  getAll: (params) => api.get('/symptoms', { params }),
  getCategories: () => api.get('/symptoms/categories'),
  create: (data) => api.post('/symptoms', data),
  update: (id, data) => api.put(`/symptoms/${id}`, data),
  delete: (id) => api.delete(`/symptoms/${id}`),
};

export const diseaseService = {
  getAll: (params) => api.get('/diseases', { params }),
  getOne: (id) => api.get(`/diseases/${id}`),
  create: (data) => api.post('/diseases', data),
  update: (id, data) => api.put(`/diseases/${id}`, data),
  delete: (id) => api.delete(`/diseases/${id}`),
};

export const diagnosisService = {
  analyze: (data) => api.post('/diagnosis/analyze', data),
  getHistory: (params) => api.get('/diagnosis/history', { params }),
  getOne: (id) => api.get(`/diagnosis/${id}`),
  getStats: () => api.get('/diagnosis/stats'),
  delete: (id) => api.delete(`/diagnosis/${id}`),
};

export const adminService = {
  getAnalytics: () => api.get('/admin/analytics'),
  getUsers: (params) => api.get('/admin/users', { params }),
  toggleUserStatus: (id, is_active) => api.patch(`/admin/users/${id}/status`, { is_active }),
  getRules: () => api.get('/admin/rules'),
  createRule: (data) => api.post('/admin/rules', data),
  deleteRule: (id) => api.delete(`/admin/rules/${id}`),
};

export const reportService = {
  getAll: () => api.get('/reports'),
  getOne: (id) => api.get(`/reports/${id}`),
};
