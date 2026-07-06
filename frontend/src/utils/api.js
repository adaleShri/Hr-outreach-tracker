import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export const outreachApi = {
  getAll:      (params) => api.get('/outreach', { params }),
  getOne:      (id)     => api.get(`/outreach/${id}`),
  create:      (data)   => api.post('/outreach', data),
  update:      (id, d)  => api.put(`/outreach/${id}`, d),
  delete:      (id)     => api.delete(`/outreach/${id}`),
  followups:   ()       => api.get('/outreach/meta/followups'),
  addNote:     (id, d)  => api.post(`/outreach/${id}/notes`, d),
  deleteNote:  (id, nid)=> api.delete(`/outreach/${id}/notes/${nid}`),
  addActivity: (id, d)  => api.post(`/outreach/${id}/activity`, d),
};

export const statsApi = {
  summary: (params) => api.get('/stats/summary', { params }),
  trend:   ()       => api.get('/stats/trend'),
};
