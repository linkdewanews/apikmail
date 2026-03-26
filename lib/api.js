const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

async function request(endpoint, options = {}) {
  const url = `${API_URL}${endpoint}`;

  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    credentials: 'include',
  };

  const res = await fetch(url, config);

  if (!res.ok) {
    const data = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(data.error || `HTTP ${res.status}`);
  }

  return res.json();
}

// Auth
export const login = (username, password) =>
  request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });

export const getMe = () => request('/api/auth/me');

export const logout = () =>
  request('/api/auth/logout', { method: 'POST' });

// Emails
export const getEmails = (address) =>
  request(`/api/emails?address=${encodeURIComponent(address)}`);

export const getEmailDetail = (id) =>
  request(`/api/emails/${id}`);

// Domains
export const getDomains = () => request('/api/domains');

export const getAllDomains = () => request('/api/domains/all');

export const createDomain = (domain) =>
  request('/api/domains', {
    method: 'POST',
    body: JSON.stringify({ domain }),
  });

export const updateDomain = (id, data) =>
  request(`/api/domains/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });

export const deleteDomain = (id) =>
  request(`/api/domains/${id}`, { method: 'DELETE' });

// Users (Admin)
export const getUsers = () => request('/api/users');

export const createUser = ({ username, password, role }) =>
  request('/api/users', {
    method: 'POST',
    body: JSON.stringify({ username, password, role }),
  });

export const updateUser = (id, data) =>
  request(`/api/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });

export const deleteUser = (id) =>
  request(`/api/users/${id}`, { method: 'DELETE' });

// Cleanup
export const runCleanup = () =>
  request('/api/cleanup', { method: 'DELETE' });

// Authenticator
export const getAuthSecrets = () => request('/api/authenticator');

export const addAuthSecret = (name, secret) =>
  request('/api/authenticator', {
    method: 'POST',
    body: JSON.stringify({ name, secret }),
  });

export const deleteAuthSecret = (id) =>
  request(`/api/authenticator/${id}`, { method: 'DELETE' });

