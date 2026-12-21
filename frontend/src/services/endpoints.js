import api from './api';

export const authService = {
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
};

export const applicationService = {
  list: (params) => api.get('/applications', { params }).then((r) => r.data),
  getById: (id) => api.get(`/applications/${id}`).then((r) => r.data),
  create: (payload) => api.post('/applications', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/applications/${id}`, payload).then((r) => r.data),
  updateStatus: (id, payload) =>
    api.patch(`/applications/${id}/status`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/applications/${id}`).then((r) => r.data),
};

export const interviewService = {
  list: (params) => api.get('/interviews', { params }).then((r) => r.data),
  getById: (id) => api.get(`/interviews/${id}`).then((r) => r.data),
  create: (payload) => api.post('/interviews', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/interviews/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/interviews/${id}`).then((r) => r.data),
};

export const dashboardService = {
  stats: () => api.get('/dashboard/stats').then((r) => r.data),
  recentApplications: (limit = 5) =>
    api.get('/dashboard/recent-applications', { params: { limit } }).then((r) => r.data),
  upcomingInterviews: (limit = 5) =>
    api.get('/dashboard/upcoming-interviews', { params: { limit } }).then((r) => r.data),
};

export const userService = {
  getProfile: () => api.get('/users/profile').then((r) => r.data),
  updateProfile: (payload) => api.put('/users/profile', payload).then((r) => r.data),
  changePassword: (payload) => api.put('/users/change-password', payload).then((r) => r.data),
};
