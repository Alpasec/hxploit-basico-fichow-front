import { renderNavbar } from './layout.js';
import { api } from './api.js';

function init() {
    renderNavbar();
    const userStr = localStorage.getItem('user');
    
    if (!userStr) {
        window.location.href = '/login.html';
        return;
    }
    
    const user = JSON.parse(userStr);
    document.getElementById('userName').textContent = user.full_name;
    document.getElementById('userRole').textContent = user.role;
    document.getElementById('profileFullName').value = user.full_name;
    document.getElementById('profileForm').addEventListener('submit', event => updateProfile(event, user));
    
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

function updateProfile(event, user) {
    event.preventDefault();
    const fullName = document.getElementById('profileFullName').value.trim();
    const alert = document.getElementById('profileAlert');
    api.patch(`/users/${user.id}`, { full_name: fullName })
        .then(response => {
            if (response.success) {
                const updatedUser = { ...user, full_name: response.data.full_name, role: response.data.role };
                localStorage.setItem('user', JSON.stringify(updatedUser));
                document.getElementById('userName').textContent = updatedUser.full_name;
                document.getElementById('userRole').textContent = updatedUser.role;
                showAlert(alert, 'Profile updated successfully', 'success');
            }
        })
        .catch(err => showAlert(alert, err.data?.message || 'Could not update profile', 'error'));
}

function showAlert(element, message, type) {
    element.className = `alert ${type === 'error' ? 'alert-error' : 'alert-success'}`;
    element.textContent = message;
    element.style.display = 'block';
}

function money(value) {
    return `S/ ${Number(value).toFixed(2)}`;
}

document.addEventListener('DOMContentLoaded', init);
