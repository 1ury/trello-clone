import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
};

// Boards
export const boardApi = {
  getAll: () => api.get('/boards'),
  getById: (id: string) => api.get(`/boards/${id}`),
  create: (data: { title: string; description?: string; background?: string; isPublic?: boolean }) =>
    api.post('/boards', data),
  update: (id: string, data: Partial<{ title: string; description: string; background: string; isPublic: boolean }>) =>
    api.put(`/boards/${id}`, data),
  delete: (id: string) => api.delete(`/boards/${id}`),

  addColumn: (boardId: string, data: { title: string }) =>
    api.post(`/boards/${boardId}/columns`, data),
  updateColumn: (boardId: string, columnId: string, data: { title: string }) =>
    api.put(`/boards/${boardId}/columns/${columnId}`, data),
  deleteColumn: (boardId: string, columnId: string) =>
    api.delete(`/boards/${boardId}/columns/${columnId}`),
  moveColumn: (boardId: string, data: { sourceIndex: number; destinationIndex: number }) =>
    api.post(`/boards/${boardId}/columns/move`, data),

  addCard: (boardId: string, columnId: string, data: { title: string; description?: string; labels?: string[]; dueDate?: string }) =>
    api.post(`/boards/${boardId}/columns/${columnId}/cards`, data),
  updateCard: (boardId: string, columnId: string, cardId: string, data: Partial<{ title: string; description: string; labels: string[]; dueDate: string }>) =>
    api.put(`/boards/${boardId}/columns/${columnId}/cards/${cardId}`, data),
  deleteCard: (boardId: string, columnId: string, cardId: string) =>
    api.delete(`/boards/${boardId}/columns/${columnId}/cards/${cardId}`),
  moveCard: (boardId: string, data: { sourceColumnId: string; destinationColumnId: string; sourceIndex: number; destinationIndex: number }) =>
    api.post(`/boards/${boardId}/cards/move`, data),
};

export default api;
