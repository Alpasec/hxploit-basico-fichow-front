import { api } from './api.js';
import { renderNavbar } from './layout.js';

function init() {
    renderNavbar();
    loadOrders();
}

function loadOrders() {
    const tbody = document.getElementById('ordersTable');
    api.get('/orders/me')
        .then(response => {
            if (response.success) {
                if (response.data.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="8" class="text-center">No orders found</td></tr>';
                    return;
                }
                tbody.innerHTML = response.data.map(order => `
                    <tr>
                        <td>#${order.id}</td>
                        <td>${new Date(order.created_at).toLocaleString()}</td>
                        <td>${renderItems(order.items || [])}</td>
                        <td>${money(order.subtotal)}</td>
                        <td>${money(order.discount_amount)}</td>
                        <td>${money(order.total_amount)}</td>
                        <td><span class="badge ${getStatusClass(order.status)}">${order.status}</span></td>
                        <td>
                            ${order.status === 'CREATED' || order.status === 'PAID' ? 
                                `<button class="btn btn-danger" style="padding: 0.25rem 0.5rem; font-size: 0.75rem;" onclick="cancelOrder(${order.id})">Cancel</button>` 
                                : ''}
                        </td>
                    </tr>
                `).join('');
            }
        })
        .catch(err => {
            tbody.innerHTML = '<tr><td colspan="8" class="text-center" style="color:var(--error);">Failed to load orders</td></tr>';
        });
}

function getStatusClass(status) {
    if (status === 'PAID') return 'badge-green';
    if (status === 'CANCELLED' || status === 'REFUNDED') return 'badge-red';
    if (status === 'CREATED') return 'badge-orange';
    return 'badge-blue';
}

window.cancelOrder = function(orderId) {
    if(!confirm('Are you sure you want to cancel this order?')) return;
    
    api.post(`/orders/${orderId}/cancel`)
        .then(res => {
            if (res.success) {
                alert('Order cancelled successfully.');
                loadOrders();
            } else {
                alert(res.message);
            }
        })
        .catch(err => alert(err.data?.message || 'Error cancelling order'));
};

function renderItems(items) {
    if (!items.length) return 'Sin detalle';
    return items.map(item => `${escapeHtml(item.product_name)} x${item.quantity}`).join('<br>');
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
