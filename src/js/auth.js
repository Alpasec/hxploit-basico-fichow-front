import { api } from './api.js';

function checkAuth() {
    const token = localStorage.getItem('access_token');
    const user = JSON.parse(localStorage.getItem('user'));
    
    if (token && user) {
        window.location.href = '/dashboard.html';
    }
}

function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const errorAlert = document.getElementById('errorAlert');

    api.post('/auth/login', { email, password })
        .then(response => {
            if (response.success) {
                localStorage.setItem('access_token', response.data.access_token);
                localStorage.setItem('user', JSON.stringify(response.data.user));
                window.location.href = '/dashboard.html';
            } else {
                showError(errorAlert, response.message);
            }
        })
        .catch(err => {
            showError(errorAlert, err.data?.message || 'Error occurred');
        });
}

function handleRegister(e) {
    e.preventDefault();
    const fullName = document.getElementById('fullName').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const errorAlert = document.getElementById('errorAlert');
    const successAlert = document.getElementById('successAlert');

    if (password !== confirmPassword) {
        showError(errorAlert, 'Passwords do not match');
        return;
    }

    api.post('/auth/register', { full_name: fullName, email, password })
        .then(response => {
            if (response.success) {
                errorAlert.classList.add('hidden');
                successAlert.classList.remove('hidden');
                successAlert.textContent = 'Registration successful! Redirecting...';
                setTimeout(() => {
                    window.location.href = '/login.html';
                }, 2000);
            } else {
                showError(errorAlert, response.message);
            }
        })
        .catch(err => {
            showError(errorAlert, err.data?.message || 'Error occurred');
        });
}

function showError(el, msg) {
    el.textContent = msg;
    el.classList.remove('hidden');
    el.style.display = 'block';
}

function init() {
    checkAuth();
    
    const loginForm = document.getElementById('loginForm');
    if (loginForm) loginForm.addEventListener('submit', handleLogin);
    
    const registerForm = document.getElementById('registerForm');
    if (registerForm) registerForm.addEventListener('submit', handleRegister);
}

document.addEventListener('DOMContentLoaded', init);
