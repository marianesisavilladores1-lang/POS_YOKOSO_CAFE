function formatTime(date) {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
}

function formatDate(date) {
    return date.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
}

function updateSidebarClock() {
    const now = new Date();
    const timeEl = document.getElementById('sidebarTime');
    const dateEl = document.getElementById('sidebarDate');
    if (timeEl) timeEl.textContent = formatTime(now);
    if (dateEl) dateEl.textContent = formatDate(now);
}

async function loadDashboard() {
    try {
        const [statsRes, historyRes] = await Promise.all([
            fetch('api/get_stats.php'),
            fetch('api/get_history.php')
        ]);
        const stats = await statsRes.json();
        const orders = await historyRes.json();

        document.getElementById('statTotalOrders').textContent = stats.total_orders ?? 0;
        document.getElementById('statPending').textContent = stats.pending ?? 0;
        document.getElementById('statCompleted').textContent = stats.completed ?? 0;

        const tbody = document.getElementById('recentActivityBody');
        if (tbody) {
            const recent = orders.slice(0, 5);
            tbody.innerHTML = recent.map(o => {
                const date = new Date(o.created_at);
                const timeStr = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
                const statusClass = o.status === 'completed' ? 'completed' : 'pending';
                const statusIcon = o.status === 'completed' ? 'ri-checkbox-circle-line' : 'ri-time-line';
                const nextStatus = { pending: 'preparing', preparing: 'ready', ready: 'completed' };
                const next = nextStatus[o.status];
                const actionBtn = next ? `<button class="btn-action" onclick="updateOrderStatus(${o.id}, '${next}')">→ ${next.charAt(0).toUpperCase() + next.slice(1)}</button>` : (o.status === 'completed' ? '' : `<button class="btn-action" onclick="markComplete(${o.id})">Complete</button>`);
                return `
                    <tr>
                        <td><strong>#${String(o.id).padStart(4, '0')}</strong></td>
                        <td>${timeStr}</td>
                        <td><strong>₱${parseFloat(o.total).toFixed(2)}</strong></td>
                        <td><span class="status ${statusClass}"><i class="${statusIcon}"></i> ${o.status}</span></td>
                        <td>${actionBtn || ''}</td>
                    </tr>
                `;
            }).join('');
        }
    } catch (e) {
        console.error('Dashboard load error:', e);
    }
}

async function markComplete(orderId) {
    const response = await fetch('api/mark_complete.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order_id: orderId })
    });
    const result = await response.json();
    if (result.success) { loadDashboard(); if (typeof loadHistory === 'function') loadHistory(); }
}

async function loadHistory() {
    try {
        const res = await fetch('api/get_history.php');
        const orders = await res.json();
        const list = document.getElementById('historyList');
        if (!list) return;
        list.innerHTML = (orders || []).map(o => {
            const date = new Date(o.created_at);
            const timeStr = date.toLocaleString();
            const pm = (o.payment_method || 'cash');
            const statusClass = ['pending','preparing','ready'].includes(o.status) ? 'pending' : 'completed';
            return `
                <div class="history-card">
                    <div class="history-info">
                        <h3>Order #${String(o.id).padStart(4, '0')}</h3>
                        <small>${timeStr}</small>
                        <div class="items-count">${o.item_count || 0} item(s) · Payment: ${pm}</div>
                    </div>
                    <div class="history-right">
                        <span class="history-badge ${statusClass}">${o.status}</span>
                        <span class="history-price">₱${parseFloat(o.total).toFixed(2)}</span>
                        <button class="btn-action" onclick="showOrderDetail(${o.id})">View Details</button>
                        <button class="btn-action" onclick="downloadOrderReceiptById(${o.id})"><i class="ri-download-line"></i> Receipt</button>
                    </div>
                </div>
            `;
        }).join('');
    } catch (e) { console.error('loadHistory error:', e); }
}

let currentOrderDetailId = null;

function closeOrderDetail() {
    document.getElementById('orderDetailModal').classList.remove('active');
    currentOrderDetailId = null;
}

async function showOrderDetail(orderId) {
    try {
        const res = await fetch('api/get_order_detail.php?id=' + orderId);
        const o = await res.json();
        if (o.error) { alert(o.error); return; }
        currentOrderDetailId = orderId;
        const pm = (o.payment_method || 'cash').charAt(0).toUpperCase() + (o.payment_method || 'cash').slice(1);
        document.getElementById('orderDetailContent').innerHTML = `
            <div class="receipt-body">
                <h3>Order #${String(o.id).padStart(4, '0')}</h3>
                <p class="receipt-date">${new Date(o.created_at).toLocaleString()}</p>
                <p>Status: <strong>${o.status}</strong> · Payment: ${pm}</p>
                <hr>
                <table class="receipt-table">
                    <thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead>
                    <tbody>
                        ${(o.items || []).map(i => `
                            <tr><td>${escapeHtml(i.name)}</td><td>${i.quantity}</td><td>₱${parseFloat(i.price).toFixed(2)}</td><td>₱${(parseFloat(i.price) * i.quantity).toFixed(2)}</td></tr>
                        `).join('')}
                    </tbody>
                </table>
                <hr>
                <div class="receipt-totals">
                    <div class="row"><span>Subtotal</span><span>₱${parseFloat(o.subtotal || 0).toFixed(2)}</span></div>
                    <div class="row"><span>Tax (8%)</span><span>₱${parseFloat(o.tax || 0).toFixed(2)}</span></div>
                    <div class="row total"><span>Total</span><span>₱${parseFloat(o.total || 0).toFixed(2)}</span></div>
                </div>
            </div>
        `;
        document.getElementById('orderDetailModal').classList.add('active');
    } catch (e) { alert('Failed to load order details'); }
}

function escapeHtml(s) {
    if (!s) return '';
    const d = document.createElement('div');
    d.textContent = s;
    return d.innerHTML.replace(/'/g, "\\'");
}

function downloadOrderReceipt() {
    if (currentOrderDetailId) downloadOrderReceiptById(currentOrderDetailId);
}

async function downloadOrderReceiptById(orderId) {
    try {
        const res = await fetch('api/get_order_detail.php?id=' + orderId);
        const o = await res.json();
        if (o.error) { alert(o.error); return; }
        const pm = (o.payment_method || 'cash').charAt(0).toUpperCase() + (o.payment_method || 'cash').slice(1);
        const html = `
            <div class="receipt-body">
                <h3>Yokoso Cafe</h3>
                <p class="receipt-sub">Order #${String(o.id).padStart(4, '0')}</p>
                <p class="receipt-date">${new Date(o.created_at).toLocaleString()}</p>
                <p>Payment: ${pm}</p>
                <hr>
                <table class="receipt-table">
                    <thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead>
                    <tbody>
                        ${(o.items || []).map(i => `
                            <tr><td>${i.name}</td><td>${i.quantity}</td><td>₱${parseFloat(i.price).toFixed(2)}</td><td>₱${(parseFloat(i.price) * i.quantity).toFixed(2)}</td></tr>
                        `).join('')}
                    </tbody>
                </table>
                <hr>
                <div class="receipt-totals">
                    <div class="row"><span>Subtotal</span><span>₱${parseFloat(o.subtotal || 0).toFixed(2)}</span></div>
                    <div class="row"><span>Tax (8%)</span><span>₱${parseFloat(o.tax || 0).toFixed(2)}</span></div>
                    <div class="row total"><span>Total</span><span>₱${parseFloat(o.total || 0).toFixed(2)}</span></div>
                </div>
                <p class="receipt-thanks">Thank you for your order!</p>
            </div>
        `;
        const w = window.open('', '_blank');
        w.document.write('<html><head><title>Receipt - Yokoso Cafe</title><style>body{font-family:monospace;padding:20px;max-width:300px;margin:0 auto}table{width:100%;border-collapse:collapse}th,td{padding:6px 0;border-bottom:1px solid #eee}th{text-align:left}.total{font-weight:bold;font-size:1.2em}h2,h3{margin:0 0 10px}</style></head><body>' + html + '</body></html>');
        w.document.close();
        w.print();
        w.close();
    } catch (e) { alert('Failed to download receipt'); }
}

setInterval(updateSidebarClock, 1000);
updateSidebarClock();
