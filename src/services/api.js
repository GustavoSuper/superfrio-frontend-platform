import axios from 'axios';

const api = axios.create({
    baseURL: process.env.REACT_APP_API_URL
})

// Manda o token (JWT) do login em toda chamada à API. Sem token salvo, nada muda.
// O botão Sair faz localStorage.clear(), que também apaga o token.
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('sftoken');
    if (token && !(config.headers && config.headers.Authorization)) {
        config.headers = { ...config.headers, Authorization: `Bearer ${token}` };
    }
    return config;
});

export default api;