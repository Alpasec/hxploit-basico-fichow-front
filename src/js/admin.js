import { api } from './api.js';
import { renderNavbar } from './layout.js';

let usersById = {};

function init() {
    renderNavbar();
    const userStr = localStorage.getItem('user');
    if (!userStr || JSON.parse(userStr).role !== 'ADMIN') {
        window.location.href = '/dashboard.html';
        return;
    }

    document.getElementById('productForm').addEventListener('submit', createProduct);
    document.getElementById('couponForm').addEventListener('submit', createCoupon);
    loadAdmin();
}

async function loadAdmin() {
    await loadSummary();
    await loadUsers();
    await Promise.allSettled([
        loadProducts(),
        loadCoupons(),
        loadOrders(),
        loadTransactions()
    ]);
}

async function loadSummary() {
    try {
        const response = await api.get('/admin/summary');
        if (!response.success) return;
        const data = response.data;
        document.getElementById('totalUsers').textContent = data.total_users;
        document.getElementById('totalProducts').textContent = data.total_products;
        document.getElementById('totalOrders').textContent = data.total_orders;
        document.getElementById('totalSales').textContent = money(data.total_sales);
        document.getElementById('totalTransactions').textContent = data.total_transactions || 0;
        document.getElementById('totalWalletBalance').textContent = money(data.total_wallet_balance || 0);
    } catch (err) {
        showAlert(err.data?.message || 'Could not load admin summary', 'error');
    }
}

async function loadUsers() {
    const tbody = document.getElementById('usersTable');
    try {
        const response = await api.get('/users');
        if (!response.success) return;
        usersById = Object.fromEntries(response.data.map(user => [user.id, user]));
        if (!response.data.length) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center">No users found</td></tr>';
            return;
        }
        tbody.innerHTML = response.data.map(user => `
            <tr>
                <td>#${user.id}</td>
                <td>${escapeHtml(user.full_name)}</td>
                <td>${escapeHtml(user.email)}</td>
                <td>
                    <select class="form-control" onchange="setUserRole(${user.id}, this.value)">
                        <option value="CUSTOMER" ${user.role === 'CUSTOMER' ? 'selected' : ''}>CUSTOMER</option>
                        <option value="ADMIN" ${user.role === 'ADMIN' ? 'selected' : ''}>ADMIN</option>
                    </select>
                </td>
                <td><span class="badge ${user.is_active ? 'badge-green' : 'badge-red'}">${user.is_active ? 'ACTIVE' : 'INACTIVE'}</span></td>
                <td>
                    <button class="btn ${user.is_active ? 'btn-danger' : 'btn-secondary'} btn-sm" onclick="setUserStatus(${user.id}, ${!user.is_active})">
                        ${user.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (err) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center" style="color:var(--error);">Failed to load users</td></tr>';
    }
}

async function loadProducts() {
    const tbody = document.getElementById('productsTable');
    try {
        const response = await api.get('/products/all');
        if (!response.success) return;
        if (!response.data.length) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center">No products found</td></tr>';
            return;
        }
        tbody.innerHTML = response.data.map(product => `
            <tr>
                <td>#${product.id}</td>
                <td>${escapeHtml(product.name)}</td>
                <td>${escapeHtml(product.category)}</td>
                <td>${money(product.price)}</td>
                <td><input id="stock-${product.id}" class="form-control" type="number" min="0" value="${product.stock}"></td>
                <td><span class="badge ${product.is_active ? 'badge-green' : 'badge-red'}">${product.is_active ? 'ACTIVE' : 'INACTIVE'}</span></td>
                <td>
                    <div class="table-actions">
                        <button class="btn btn-secondary btn-sm" onclick="updateProductStock(${product.id})">Save Stock</button>
                        <button class="btn ${product.is_active ? 'btn-danger' : 'btn-secondary'} btn-sm" onclick="setProductStatus(${product.id}, ${!product.is_active})">
                            ${product.is_active ? 'Disable' : 'Enable'}
                        </button>
                        <button class="btn btn-danger btn-sm" onclick="deleteProduct(${product.id})">Delete</button>
                    </div>
                </td>
            </tr>
        `).join('');
    } catch (err) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center" style="color:var(--error);">Failed to load products</td></tr>';
    }
}

async function loadCoupons() {
    const tbody = document.getElementById('couponsTable');
    try {
        const response = await api.get('/coupons');
        if (!response.success) return;
        if (!response.data.length) {
            tbody.innerHTML = '<tr><td colspan="8" class="text-center">No coupons found</td></tr>';
            return;
        }
        tbody.innerHTML = response.data.map(coupon => `
            <tr>
                <td>#${coupon.id}</td>
                <td>${escapeHtml(coupon.code)}</td>
                <td>${coupon.discount_type}</td>
                <td>${coupon.discount_type === 'PERCENTAGE' ? `${Number(coupon.discount_value).toFixed(2)}%` : money(coupon.discount_value)}</td>
                <td>${coupon.used_count}${coupon.max_uses ? `/${coupon.max_uses}` : ''}</td>
                <td>${money(coupon.min_purchase_amount)}</td>
                <td><span class="badge ${coupon.is_active ? 'badge-green' : 'badge-red'}">${coupon.is_active ? 'ACTIVE' : 'INACTIVE'}</span></td>
                <td>
                    <button class="btn ${coupon.is_active ? 'btn-danger' : 'btn-secondary'} btn-sm" onclick="setCouponStatus(${coupon.id}, ${!coupon.is_active})">
                        ${coupon.is_active ? 'Disable' : 'Enable'}
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (err) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center" style="color:var(--error);">Failed to load coupons</td></tr>';
    }
}

async function loadOrders() {
    const tbody = document.getElementById('ordersTable');
    try {
        const response = await api.get('/orders');
        if (!response.success) return;
        if (!response.data.length) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center">No orders found</td></tr>';
            return;
        }
        tbody.innerHTML = response.data.map(order => `
            <tr>
                <td>#${order.id}</td>
                <td>${escapeHtml(usersById[order.user_id]?.email || `User ${order.user_id}`)}</td>
                <td>${renderItems(order.items || [])}</td>
                <td>${money(order.total_amount)}</td>
                <td><span class="badge ${getStatusClass(order.status)}">${order.status}</span></td>
                <td>
                    <div class="table-actions">
                        ${order.status === 'REFUNDED' || order.status === 'CANCELLED' ? '<span class="badge badge-blue">Closed</span>' : `
                            <select id="order-status-${order.id}" class="form-control">
                                ${renderStatusOptions(order.status)}
                            </select>
                            <button class="btn btn-secondary btn-sm" onclick="updateOrderStatus(${order.id})">Save</button>
                        `}
                        ${order.status === 'PAID' || order.status === 'DELIVERED' ? `<button class="btn btn-danger btn-sm" onclick="refundOrder(${order.id})">Refund</button>` : ''}
                        ${order.status === 'CREATED' || order.status === 'PAID' ? `<button class="btn btn-danger btn-sm" onclick="cancelOrderAdmin(${order.id})">Cancel</button>` : ''}
                    </div>
                </td>
            </tr>
        `).join('');
    } catch (err) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center" style="color:var(--error);">Failed to load orders</td></tr>';
    }
}

async function loadTransactions() {
    const tbody = document.getElementById('transactionsTable');
    try {
        const response = await api.get('/transactions');
        if (!response.success) return;
        if (!response.data.length) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center">No transactions found</td></tr>';
            return;
        }
        tbody.innerHTML = response.data.map(tx => `
            <tr>
                <td>#${tx.id}</td>
                <td>${escapeHtml(usersById[tx.user_id]?.email || `User ${tx.user_id}`)}</td>
                <td>${tx.order_id ? `#${tx.order_id}` : '-'}</td>
                <td><span class="badge ${tx.type === 'PURCHASE' ? 'badge-orange' : 'badge-green'}">${tx.type}</span></td>
                <td>${money(tx.amount)}</td>
                <td>${money(tx.balance_before)} -> ${money(tx.balance_after)}</td>
                <td>${new Date(tx.created_at).toLocaleString()}</td>
            </tr>
        `).join('');
    } catch (err) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center" style="color:var(--error);">Failed to load transactions</td></tr>';
    }
}

async function createProduct(event) {
    event.preventDefault();
    const body = {
        name: document.getElementById('productName').value.trim(),
        description: document.getElementById('productDescription').value.trim() || null,
        price: Number(document.getElementById('productPrice').value),
        stock: Number(document.getElementById('productStock').value),
        category: document.getElementById('productCategory').value.trim(),
        image_url: document.getElementById('productImage').value.trim() || null,
        is_active: true
    };
    try {
        await api.post('/products', body);
        document.getElementById('productForm').reset();
        showAlert('Product created successfully');
        await loadProducts();
        await loadSummary();
    } catch (err) {
        showAlert(err.data?.message || 'Could not create product', 'error');
    }
}

async function createCoupon(event) {
    event.preventDefault();
    const expiresAt = document.getElementById('couponExpiresAt').value;
    const maxUses = document.getElementById('couponMaxUses').value;
    const body = {
        code: document.getElementById('couponCode').value.trim().toUpperCase(),
        discount_type: document.getElementById('couponType').value,
        discount_value: Number(document.getElementById('couponValue').value),
        max_uses: maxUses ? Number(maxUses) : null,
        min_purchase_amount: Number(document.getElementById('couponMinPurchase').value || 0),
        is_active: true,
        expires_at: expiresAt ? new Date(expiresAt).toISOString() : null
    };
    try {
        await api.post('/coupons', body);
        document.getElementById('couponForm').reset();
        showAlert('Coupon created successfully');
        await loadCoupons();
    } catch (err) {
        showAlert(err.data?.message || 'Could not create coupon', 'error');
    }
}

window.setUserStatus = async function(userId, isActive) {
    try {
        await api.patch(`/users/${userId}/status`, { is_active: isActive });
        showAlert('User status updated');
        await loadUsers();
    } catch (err) {
        showAlert(err.data?.message || 'Could not update user status', 'error');
    }
};

window.setUserRole = async function(userId, role) {
    try {
        await api.patch(`/users/${userId}/role`, { role });
        showAlert('User role updated');
        await loadUsers();
    } catch (err) {
        showAlert(err.data?.message || 'Could not update user role', 'error');
    }
};

window.updateProductStock = async function(productId) {
    const stock = Number(document.getElementById(`stock-${productId}`).value);
    try {
        await api.patch(`/products/${productId}/stock`, { stock });
        showAlert('Product stock updated');
        await loadProducts();
    } catch (err) {
        showAlert(err.data?.message || 'Could not update stock', 'error');
    }
};

window.setProductStatus = async function(productId, isActive) {
    try {
        await api.patch(`/products/${productId}/status`, { is_active: isActive });
        showAlert('Product status updated');
        await loadProducts();
    } catch (err) {
        showAlert(err.data?.message || 'Could not update product status', 'error');
    }
};

window.deleteProduct = async function(productId) {
    if (!confirm('Delete this product?')) return;
    try {
        await api.delete(`/products/${productId}`);
        showAlert('Product deleted');
        await loadProducts();
        await loadSummary();
    } catch (err) {
        showAlert(err.data?.message || 'Could not delete product', 'error');
    }
};

window.setCouponStatus = async function(couponId, isActive) {
    try {
        await api.patch(`/coupons/${couponId}/status`, { is_active: isActive });
        showAlert('Coupon status updated');
        await loadCoupons();
    } catch (err) {
        showAlert(err.data?.message || 'Could not update coupon status', 'error');
    }
};

window.updateOrderStatus = async function(orderId) {
    const status = document.getElementById(`order-status-${orderId}`).value;
    try {
        await api.patch(`/orders/${orderId}/status`, { status });
        showAlert('Order status updated');
        await loadOrders();
        await loadSummary();
    } catch (err) {
        showAlert(err.data?.message || 'Could not update order status', 'error');
    }
};

window.refundOrder = async function(orderId) {
    if (!confirm('Refund this order?')) return;
    try {
        await api.post(`/orders/${orderId}/refund`);
        showAlert('Order refunded');
        await loadOrders();
        await loadTransactions();
        await loadSummary();
    } catch (err) {
        showAlert(err.data?.message || 'Could not refund order', 'error');
    }
};

window.cancelOrderAdmin = async function(orderId) {
    if (!confirm('Cancel this order?')) return;
    try {
        await api.post(`/orders/${orderId}/cancel`);
        showAlert('Order cancelled');
        await loadOrders();
        await loadTransactions();
        await loadSummary();
    } catch (err) {
        showAlert(err.data?.message || 'Could not cancel order', 'error');
    }
};

function renderItems(items) {
    if (!items.length) return 'Sin detalle';
    return items.map(item => `${escapeHtml(item.product_name)} x${item.quantity}`).join('<br>');
}

function renderStatusOptions(current) {
    return ['CREATED', 'PAID', 'DELIVERED'].map(status => `
        <option value="${status}" ${status === current ? 'selected' : ''}>${status}</option>
    `).join('');
}

function getStatusClass(status) {
    if (status === 'PAID') return 'badge-green';
    if (status === 'CANCELLED' || status === 'REFUNDED') return 'badge-red';
    if (status === 'CREATED') return 'badge-orange';
    if (status === 'DELIVERED') return 'badge-green';
    return 'badge-blue';
}

function showAlert(message, type = 'success') {
    const alert = document.getElementById('adminAlert');
    alert.className = `alert ${type === 'error' ? 'alert-error' : 'alert-success'}`;
    alert.textContent = message;
    alert.style.display = 'block';
    setTimeout(() => {
        alert.style.display = 'none';
    }, 3500);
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
