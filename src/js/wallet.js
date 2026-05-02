import { api } from './api.js';
import { renderNavbar } from './layout.js';

function init() {
    renderNavbar();
    loadWallet();
    loadTransactions();
    
    document.getElementById('topupForm').addEventListener('submit', handleTopup);
    document.getElementById('quickTopupBtn').addEventListener('click', () => topUp(100));
}

function loadWallet() {
    api.get('/wallets/me')
        .then(response => {
            if (response.success) {
                return api.get(`/wallets/${response.data.id}`);
            }
        })
        .then(response => {
            if (response?.success) {
                document.getElementById('walletBalance').textContent = money(response.data.balance);
            }
        })
        .catch(err => {
            document.getElementById('walletBalance').textContent = 'Error';
        });
}

function loadTransactions() {
    const tbody = document.getElementById('transactionsTable');
    api.get('/transactions/me')
        .then(response => {
            if (response.success) {
                if (response.data.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="5" class="text-center">No transactions found</td></tr>';
                    return;
                }
                tbody.innerHTML = response.data.map(tx => `
                    <tr>
                        <td>${new Date(tx.created_at).toLocaleString()}</td>
                        <td>${tx.type}</td>
                        <td style="color: ${tx.type === 'PURCHASE' ? 'var(--error)' : 'var(--success)'}">
                            ${tx.type === 'PURCHASE' ? '-' : '+'}${money(tx.amount)}
                        </td>
                        <td>${escapeHtml(tx.description || '')}</td>
                        <td><button class="btn btn-secondary btn-sm" onclick="viewTransaction(${tx.id})">View</button></td>
                    </tr>
                `).join('');
            }
        })
        .catch(err => {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center" style="color:var(--error);">Failed to load transactions</td></tr>';
        });
}

function handleTopup(e) {
    e.preventDefault();
    const amount = parseFloat(document.getElementById('amount').value);
    
    if (isNaN(amount) || amount <= 0) {
        alert('Please enter a valid amount');
        return;
    }
    
    topUp(amount);
}

function topUp(amount) {
    api.post('/wallets/top-up', { amount })
        .then(res => {
            if (res.success) {
                alert('Wallet topped up successfully!');
                document.getElementById('amount').value = '';
                loadWallet();
                loadTransactions();
            } else {
                alert(res.message);
            }
        })
        .catch(err => alert(err.data?.message || 'Error topping up wallet'));
}

window.viewTransaction = function(transactionId) {
    api.get(`/transactions/${transactionId}`)
        .then(response => {
            if (response.success) {
                const tx = response.data;
                alert(`Transaction #${tx.id}\nUser: ${tx.user_id}\nType: ${tx.type}\nAmount: ${money(tx.amount)}\nBefore: ${money(tx.balance_before)}\nAfter: ${money(tx.balance_after)}`);
            }
        })
        .catch(err => alert(err.data?.message || 'Error loading transaction'));
};

function money(value) {
    return `S/ ${Number(value).toFixed(2)}`;
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.innerText = str;
    return div.innerHTML;
}

document.addEventListener('DOMContentLoaded', init);
