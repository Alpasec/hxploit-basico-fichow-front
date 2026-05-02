import { renderNavbar } from './layout.js';
import { api } from './api.js';

function init() {
    renderNavbar();
    const token = localStorage.getItem('access_token');
    const userStr = localStorage.getItem('user');
    
    if (!token || !userStr) {
        window.location.href = '/login.html';
        return;
    }
    
    const user = JSON.parse(userStr);
    document.getElementById('userName').textContent = user.full_name;
    document.getElementById('userRole').textContent = user.role;
    
    if (user.role === 'ADMIN') {
        document.getElementById('adminPanelLink').classList.remove('hidden');
    }

    api.get('/wallets/me')
        .then(response => {
            if (response.success) {
                document.getElementById('walletBalance').textContent = money(response.data.balance);
            }
        })
        .catch(() => {
            document.getElementById('walletBalance').textContent = 'No disponible';
        });
}

function money(value) {
    return `S/ ${Number(value).toFixed(2)}`;
}

document.addEventListener('DOMContentLoaded', init);
