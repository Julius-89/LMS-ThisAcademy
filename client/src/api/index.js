const API_BASE = '/api';

async function request(path, options = {}) {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || 'Something went wrong');
  }

  return data;
}

export const api = {
  auth: {
    login: (email, password) =>
      request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
    register: (data) =>
      request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
    me: () => request('/auth/me'),
  },
  courses: {
    list: () => request('/courses'),
    get: (id) => request(`/courses/${id}`),
    create: (data) => request('/courses', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/courses/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => request(`/courses/${id}`, { method: 'DELETE' }),
    enroll: (id) => request(`/courses/${id}/enroll`, { method: 'POST' }),
  },
  lessons: {
    create: (data) => request('/lessons', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/lessons/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => request(`/lessons/${id}`, { method: 'DELETE' }),
    complete: (id) => request(`/lessons/${id}/complete`, { method: 'POST' }),
  },
  quizzes: {
    get: (id) => request(`/quizzes/${id}`),
    create: (data) => request('/quizzes', { method: 'POST', body: JSON.stringify(data) }),
    delete: (id) => request(`/quizzes/${id}`, { method: 'DELETE' }),
    submit: (id, answers) =>
      request(`/quizzes/${id}/submit`, { method: 'POST', body: JSON.stringify({ answers }) }),
  },
  progress: {
    dashboard: () => request('/progress/dashboard'),
  },
};
