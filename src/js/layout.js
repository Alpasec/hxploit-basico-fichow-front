import { api } from './api.js';

export function renderNavbar() {
    const navbarEl = document.getElementById('navbar');
    if (!navbarEl) return;
    
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;
    
    let linksHTML = '';
    
    if (user) {
        linksHTML = `
            <a href="/dashboard.html" class="nav-link">Dashboard</a>
            <a href="/products.html" class="nav-link">Products</a>
            <a href="/cart.html" class="nav-link">Cart</a>
            <a href="/wallet.html" class="nav-link">Wallet</a>
            <a href="/orders.html" class="nav-link">Orders</a>
        `;
        if (user.role === 'ADMIN') {
            linksHTML += `<a href="/admin.html" class="nav-link" style="color:var(--error);">Admin</a>`;
        }
        linksHTML += `<button id="logoutBtn" class="btn btn-secondary">Logout (${user.full_name})</button>`;
    } else {
        linksHTML = `
            <a href="/login.html" class="btn btn-secondary">Sign In</a>
            <a href="/register.html" class="btn btn-primary">Sign Up</a>
        `;
    }
    
    navbarEl.innerHTML = `
        <nav class="navbar">
            <div class="container">
                <a href="/" class="brand">Fichow</a>
                <div class="nav-links">
                    ${linksHTML}
                </div>
            </div>
        </nav>
    `;
    
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            api.post('/auth/logout', {})
                .finally(() => {
                    localStorage.removeItem('user');
                    window.location.href = '/login.html';
                });
        });
    }
}
