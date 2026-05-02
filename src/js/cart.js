import { api } from './api.js';
import { renderNavbar } from './layout.js';

let currentCart = null;

function init() {
    renderNavbar();
    loadCart();
    
    document.getElementById('checkoutBtn').addEventListener('click', handleCheckout);
    document.getElementById('applyCouponBtn').addEventListener('click', applyCoupon);
    document.getElementById('clearCartBtn').addEventListener('click', clearCart);
}

function loadCart() {
    const cartContainer = document.getElementById('cartItems');
    const token = localStorage.getItem('access_token');
    if (!token) return;

    api.get('/cart')
        .then(response => {
            if (response.success) {
                currentCart = response.data;
                renderCart();
            }
        })
        .catch(err => {
            cartContainer.innerHTML = '<tr><td colspan="5">Error loading cart</td></tr>';
        });
}

function renderCart() {
    const cartItems = document.getElementById('cartItems');
    if (!currentCart || currentCart.items.length === 0) {
        cartItems.innerHTML = '<tr><td colspan="5" class="text-center">Your cart is empty</td></tr>';
        updateTotals(0, 0, 0);
        document.getElementById('checkoutBtn').disabled = true;
        return;
    }

    document.getElementById('checkoutBtn').disabled = false;
    cartItems.innerHTML = currentCart.items.map(item => `
        <tr>
            <td>${escapeHtml(item.product.name)}</td>
            <td>${money(item.product.price)}</td>
            <td>
                <input type="number" class="form-control" style="width:80px" value="${item.quantity}" min="1" 
                    onchange="updateQuantity(${item.id}, this.value)">
            </td>
            <td>${money(item.subtotal)}</td>
            <td>
                <button class="btn btn-danger" onclick="removeItem(${item.id})">Remove</button>
            </td>
        </tr>
    `).join('');
    
    updateTotals(currentCart.total, 0, currentCart.total);
}

function updateTotals(subtotal, discount, total) {
    document.getElementById('subtotalAmt').textContent = money(subtotal);
    document.getElementById('discountAmt').textContent = `-${money(discount)}`;
    document.getElementById('totalAmt').textContent = money(total);
}

window.updateQuantity = function(itemId, newQuantity) {
    api.patch(`/cart/items/${itemId}`, { quantity: parseInt(newQuantity) })
        .then(() => loadCart())
        .catch(err => alert(err.data?.message || 'Error updating quantity'));
};

window.removeItem = function(itemId) {
    api.delete(`/cart/items/${itemId}`)
        .then(() => loadCart())
        .catch(err => alert(err.data?.message || 'Error removing item'));
};

function applyCoupon() {
    const code = document.getElementById('couponCode').value;
    if (!code) return;
    
    api.post('/cart/validate', { coupon_code: code })
        .then(res => {
            if (res.success) {
                updateTotals(res.data.subtotal, res.data.discount, res.data.total);
                alert('Coupon applied!');
            } else {
                alert(res.message);
            }
        })
        .catch(err => alert(err.data?.message || 'Invalid coupon'));
}

function handleCheckout() {
    const code = document.getElementById('couponCode').value;
    const body = code ? { coupon_code: code } : {};
    
    api.post('/orders', body)
        .then(res => {
            if (res.success) {
                alert('Order placed successfully!');
                window.location.href = '/orders.html';
            } else {
                alert(res.message);
            }
        })
        .catch(err => alert(err.data?.message || 'Error placing order'));
}

function clearCart() {
    api.delete('/cart/clear')
        .then(() => loadCart())
        .catch(err => alert(err.data?.message || 'Error clearing cart'));
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.innerText = str;
    return div.innerHTML;
}

function money(value) {
    return `S/ ${Number(value).toFixed(2)}`;
}

document.addEventListener('DOMContentLoaded', init);
