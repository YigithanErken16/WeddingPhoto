import axios from 'axios';
import { API_BASE_URL } from './config';

const api = axios.create({ baseURL: API_BASE_URL });

// HTTP header'ları sadece Latin-1 karakter taşıyabilir
const adminHeaders = (password) => {
    if (/[^\u0020-\u00ff]/.test(password)) {
        throw Object.assign(new Error('Geçersiz şifre'), { response: { status: 401 } });
    }
    return { 'X-Admin-Password': password };
};

export const listPhotos = async () => (await api.get('/list')).data;

export const uploadPhoto = (file, uploaderName) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('uploaderName', uploaderName);
    return api.post('/upload', formData);
};

export const setPhotoLike = (id, liked) => api.post(`/${liked ? 'like' : 'unlike'}/${id}`);

export const deletePhoto = async (id, password) =>
    api.delete(`/delete/${id}`, { headers: adminHeaders(password) });

export const downloadArchive = async (password) =>
    (await api.get('/download-all', { headers: adminHeaders(password), responseType: 'blob' })).data;
