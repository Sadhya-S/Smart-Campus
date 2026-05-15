import axios from 'axios';

const getBaseURL = () => {
  const url = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  return url.endsWith('/api') ? url : `${url}/api`;
};

const API = axios.create({
  baseURL: getBaseURL(),
});

// Add token to requests
API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token');
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

// Auth APIs
export const login = (formData) => API.post('/auth/login', formData);
export const register = (formData) => API.post('/auth/register', formData);
export const getProfile = () => API.get('/auth/profile');
export const updateProfile = (formData) => API.put('/auth/profile', formData);
export const fetchAllUsers = () => API.get('/auth/users');
export const updateUserRole = (id, roleData) => API.put(`/auth/users/${id}/role`, roleData);
export const requestAdmin = (data) => API.post('/auth/request-admin', data);

// Club APIs
export const fetchClubs = (params) => API.get('/clubs', { params });
export const fetchClubById = (id) => API.get(`/clubs/${id}`);
export const fetchMyClub = () => API.get('/clubs/admin/my-club');
export const createClub = (clubData) => API.post('/clubs', clubData);
export const updateClub = (id, clubData) => API.put(`/clubs/${id}`, clubData);

// Application APIs
export const applyToClub = (applicationData) => API.post('/applications', applicationData);
export const fetchMyApplications = () => API.get('/applications/my-applications');
export const fetchClubApplications = (clubId, params) => API.get(`/applications/club/${clubId}`, { params });
export const updateApplicationStatus = (id, statusData) => API.put(`/applications/${id}`, statusData);

// Event APIs
export const fetchEvents = (params) => API.get('/events', { params });
export const fetchClubEvents = (clubId) => API.get(`/events/club/${clubId}`);
export const fetchEventById = (id) => API.get(`/events/${id}`);
export const registerForEvent = (id) => API.post(`/events/${id}/register`);
export const createEvent = (eventData) => API.post('/events', eventData);
export const updateEvent = (id, eventData) => API.put(`/events/${id}`, eventData);
export const deleteEvent = (id) => API.delete(`/events/${id}`);

// Notification APIs
export const fetchNotifications = () => API.get('/notifications');
export const markNotificationRead = (id) => API.put(`/notifications/${id}/read`);
export const markAllRead = () => API.put('/notifications/mark-all-read');
export const fetchUnreadCount = () => API.get('/notifications/unread-count');

export default API;
