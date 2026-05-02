import { config } from './config.js';

export const api = {
    async request(endpoint, options = {}) {
        const url = `${config.apiBaseUrl}${endpoint}`;
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers,
        };

        const token = localStorage.getItem('access_token');
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const configOptions = {
            method: options.method || 'GET',
            headers,
        };

        if (options.body) {
            configOptions.body = JSON.stringify(options.body);
        }

        try {
            const response = await fetch(url, configOptions);
            const data = await response.json();
            
            if (!response.ok) {
                if (response.status === 401 && !url.includes('/auth/login')) {
                    localStorage.removeItem('access_token');
                    localStorage.removeItem('user');
                    window.location.href = '/login.html';
                }
                throw { status: response.status, data };
            }
            return data;
        } catch (error) {
            if (error.status) throw error;
            throw { status: 500, data: { message: 'Network error or server is down' } };
        }
    },

    get(endpoint, headers = {}) {
        return this.request(endpoint, { method: 'GET', headers });
    },

    post(endpoint, body, headers = {}) {
        return this.request(endpoint, { method: 'POST', body, headers });
    },

    patch(endpoint, body, headers = {}) {
        return this.request(endpoint, { method: 'PATCH', body, headers });
    },

    delete(endpoint, headers = {}) {
        return this.request(endpoint, { method: 'DELETE', headers });
    }
};
