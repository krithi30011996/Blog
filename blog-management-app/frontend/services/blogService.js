import axios from 'axios';

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const TOKEN_STORAGE_KEY = 'editorial_token';

const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 8000,
});

apiClient.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = window.localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

/**
 * Resolves a stored image path (e.g. "/uploads/blog-123.jpg") to a full URL.
 */
export function getImageUrl(imagePath) {
  if (!imagePath) return null;
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  const normalizedPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
  return `${API_BASE_URL}${normalizedPath}`;
}

/**
 * Extracts a user-friendly error message from an Axios error.
 */
export function extractErrorMessage(error, fallback = 'Something went wrong.') {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'Request timed out. Please try again.';
  }
  if (error?.message === 'Network Error') {
    return 'Unable to reach the server. Please ensure the backend API is running.';
  }
  return error?.message || fallback;
}

/**
 * Estimates reading time in minutes (200 words per minute).
 */
export function calculateReadingTime(text) {
  if (!text || typeof text !== 'string') return 1;
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

/**
 * Strips common Markdown syntax for clean card excerpts.
 */
export function stripMarkdown(text) {
  if (!text || typeof text !== 'string') return '';
  return text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^>\s+/gm, '')
    .replace(/[*_~]+/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function getAllBlogs(params = {}) {
  const response = await apiClient.get('/blogs', { params });
  return response.data;
}

export async function getBlogById(id, { preview = false } = {}) {
  const response = await apiClient.get(`/blogs/${id}`, {
    params: preview ? { preview: '1' } : {},
  });
  return response.data;
}

export async function createBlog(formData) {
  const response = await apiClient.post('/blogs', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}

export async function updateBlog(id, formData) {
  const response = await apiClient.put(`/blogs/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}

export async function deleteBlog(id) {
  const response = await apiClient.delete(`/blogs/${id}`);
  return response.data;
}

export async function loginUser(credentials) {
  const response = await apiClient.post('/auth/login', credentials);
  return response.data;
}

export async function registerUser(payload) {
  const response = await apiClient.post('/auth/register', payload);
  return response.data;
}

export async function getCurrentUser() {
  const response = await apiClient.get('/auth/me');
  return response.data;
}
