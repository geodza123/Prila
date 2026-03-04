/**
 * PhotoVote Admin API — обёртка для fetch-запросов с auth-токеном
 */
const API = {
    baseUrl: '/api',

    getToken() {
        return localStorage.getItem('admin_token');
    },

    setToken(token) {
        localStorage.setItem('admin_token', token);
    },

    clearToken() {
        localStorage.removeItem('admin_token');
    },

    async request(path, options = {}) {
        const token = this.getToken();
        const headers = {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` }),
            ...options.headers,
        };

        try {
            const res = await fetch(`${this.baseUrl}${path}`, { ...options, headers });

            if (res.status === 401 || res.status === 403) {
                this.clearToken();
                window.location.href = '/admin-panel/index.html';
                return null;
            }

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || data.error || 'Request failed');
            }

            return data;
        } catch (err) {
            console.error(`API Error [${path}]:`, err);
            throw err;
        }
    },

    get(path) {
        return this.request(path, { method: 'GET' });
    },

    post(path, body) {
        return this.request(path, {
            method: 'POST',
            body: JSON.stringify(body ?? {}),
        });
    },

    patch(path, body) {
        return this.request(path, { method: 'PATCH', body: JSON.stringify(body) });
    },

    // Auth
    async login(email, password) {
        const data = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
        if (data && data.token) {
            this.setToken(data.token);
        }
        return data;
    },

    logout() {
        this.clearToken();
        window.location.href = '/admin-panel/index.html';
    },

    // Admin endpoints
    getStats: () => API.get('/admin/stats'),
    getUsers: (search) => API.get(`/admin/users${search ? `?search=${encodeURIComponent(search)}` : ''}`),
    banUser: (id) => API.post(`/admin/users/${id}/ban`),
    unbanUser: (id) => API.post(`/admin/users/${id}/unban`),
    generatePassword: (id) => API.post(`/admin/users/${id}/generate-password`),
    getUserPolls: (id) => API.get(`/admin/users/${id}/polls`),
    moderatePoll: (id, action) => API.patch(`/admin/polls/${id}/moderate`, { action }),
    getReports: (status) => API.get(`/admin/reports${status ? `?status=${status}` : ''}`),
    resolveReport: (id, action) => API.patch(`/admin/reports/${id}`, { action }),
};

// --- UI Helpers ---

function showToast(message, type = 'success') {
    // Убираем предыдущий тост
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
}

function showModal(title, bodyHtml, actions) {
    let overlay = document.getElementById('modal-overlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'modal-overlay';
        overlay.className = 'modal-overlay';
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) hideModal();
        });
        document.body.appendChild(overlay);
    }

    overlay.innerHTML = `
    <div class="modal-card">
      <h3>${title}</h3>
      ${bodyHtml}
      <div class="modal-actions" id="modal-actions"></div>
    </div>
  `;

    const footer = overlay.querySelector('#modal-actions');
    actions.forEach(({ text, className, onClick }) => {
        const btn = document.createElement('button');
        btn.className = `btn ${className || 'btn-outline'}`;
        btn.textContent = text;
        btn.addEventListener('click', () => {
            onClick();
            hideModal();
        });
        footer.appendChild(btn);
    });

    overlay.style.display = 'flex';
}

function hideModal() {
    const overlay = document.getElementById('modal-overlay');
    if (overlay) {
        overlay.style.display = 'none';
        overlay.innerHTML = '';
    }
}

function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('ru-RU', {
        day: '2-digit', month: '2-digit', year: 'numeric'
    });
}

function initials(name, email) {
    return (name || email || '?')[0].toUpperCase();
}

// Проверка авторизации при загрузке страницы
function requireAuth() {
    if (!API.getToken()) {
        window.location.href = '/admin-panel/index.html';
    }
}
