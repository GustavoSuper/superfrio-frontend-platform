import axios from 'axios';

const api = axios.create({
    baseURL: process.env.REACT_APP_API_URL
})

// Telas que funcionam sem login (não mandam para o login nem limpam nada).
const TELAS_PUBLICAS = ['/', '/login', '/validausuario', '/redefinirsenha', '/esquecisenha', '/precadastro'];

function telaPublica() {
    const caminho = window.location.pathname.replace(/\/+$/, '') || '/';
    return TELAS_PUBLICAS.some((t) => caminho === t || (t !== '/' && caminho.startsWith(t + '/')));
}

function voltarParaOLogin() {
    localStorage.clear();
    if (!telaPublica()) window.location.href = '/login';
}

// Quem entrou antes do token existir precisa entrar de novo uma vez (mesma senha).
if (localStorage.getItem('sfuserid') && !localStorage.getItem('sftoken') && !localStorage.getItem('sfsemtoken')) {
    voltarParaOLogin();
}

// Manda o token (JWT) do login em toda chamada à API. Sem token salvo, nada muda.
// O botão Sair faz localStorage.clear(), que também apaga o token.
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('sftoken');
    if (token && !(config.headers && config.headers.Authorization)) {
        config.headers = { ...config.headers, Authorization: `Bearer ${token}` };
    }
    return config;
});

// Token vencido ou inválido (a API responde 401): limpa a sessão e volta para o login.
api.interceptors.response.use(
    (resposta) => resposta,
    (erro) => {
        const status = erro && erro.response && erro.response.status;
        const url = (erro && erro.config && erro.config.url) || '';
        const ehLogin = /\/(adm)?authenticate\/?$/.test(url);
        // Só quando o token recusado foi o desta sessão (não um Authorization definido à mão na chamada).
        const enviado = erro && erro.config && erro.config.headers && erro.config.headers.Authorization;
        const tokenDaSessao = localStorage.getItem('sftoken');
        const foiOTokenDaSessao = !!tokenDaSessao && enviado === `Bearer ${tokenDaSessao}`;
        if (status === 401 && !ehLogin && foiOTokenDaSessao) {
            alert('Sua sessão expirou. Entre novamente.');
            voltarParaOLogin();
        }
        return Promise.reject(erro);
    }
);

export default api;
