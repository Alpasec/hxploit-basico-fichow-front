import { api } from './api.js';
import { renderNavbar } from './layout.js';

function init() {
    renderNavbar();
    loadProducts();
}

function loadProducts() {
    const productsGrid = document.getElementById('productsGrid');
    
    api.get('/products')
        .then(response => {
            if (response.success && response.data.length > 0) {
                productsGrid.innerHTML = response.data.map(p => `
                    <div class="card product-card">
                        <div class="product-img" style="background-image:url('${escapeAttr(p.image_url || '')}')"></div>
                        <div class="card-body product-info">
                            <h3 class="product-title">${escapeHtml(p.name)}</h3>
                            <p class="product-desc">${escapeHtml(p.description || '')}</p>
                            <div class="product-price">${money(p.price)}</div>
                            <p class="mb-4">Stock: ${p.stock}</p>
                            <button class="btn btn-primary btn-block" onclick="addToCart(${p.id})">Add to Cart</button>
                        </div>
                    </div>
                `).join('');
            } else {
                productsGrid.innerHTML = '<p>No products available right now.</p>';
            }
        })
        .catch(err => {
            productsGrid.innerHTML = '<p style="color:var(--error);">Failed to load products</p>';
        });
}

window.addToCart = function(productId) {
    const token = localStorage.getItem('access_token');
    if (!token) {
        window.location.href = '/login.html';
        return;
    }
    
    api.post('/cart/items', { product_id: productId, quantity: 1 })
        .then(res => {
            if(res.success) {
                alert('Added to cart!');
            } else {
                alert(res.message);
            }
        })
        .catch(err => alert(err.data?.message || 'Error adding to cart'));
};

function escapeHtml(str) {
    const div = document.createElement('div');
    div.innerText = str;
    return div.innerHTML;
}

function escapeAttr(str) {
    return String(str).replace(/'/g, '%27').replace(/\)/g, '%29');
}

function money(value) {
    return `S/ ${Number(value).toFixed(2)}`;
}

document.addEventListener('DOMContentLoaded', init);
