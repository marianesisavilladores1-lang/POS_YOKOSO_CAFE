async function loadQueue() {
    try {
        const res = await fetch('api/get_queue.php');
        const orders = await res.json();
        const byStatus = { pending: [], preparing: [], ready: [], completed: [] };
        (orders || []).forEach(o => {
            const s = ['pending','preparing','ready','completed'].includes(o.status) ? o.status : 'pending';
            byStatus[s].push(o);
        });
        ['pending','preparing','ready','completed'].forEach(status => {
            const el = document.getElementById('queue' + status.charAt(0).toUpperCase() + status.slice(1));
            if (!el) return;
            const nextStatus = { pending: 'preparing', preparing: 'ready', ready: 'completed', completed: null };
            el.innerHTML = (byStatus[status] || []).map(o => {
                const date = new Date(o.created_at);
                const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
                const next = nextStatus[status];
                return `
                    <div class="queue-card">
                        <h5>Order #${String(o.id).padStart(4, '0')}</h5>
                        <small>${timeStr} · ₱${parseFloat(o.total).toFixed(2)}</small>
                        <div class="queue-actions">
                            ${next ? `<button class="btn-small" onclick="updateOrderStatus(${o.id}, '${next}')">→ ${next.charAt(0).toUpperCase() + next.slice(1)}</button>` : ''}
                            <button class="btn-small" onclick="showOrderDetail(${o.id})">View</button>
                        </div>
                    </div>
                `;
            }).join('') || '<p class="empty-queue">No orders</p>';
        });
    } catch (e) { console.error('loadQueue error:', e); }
}

async function updateOrderStatus(orderId, status) {
    const res = await fetch('api/update_order_status.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order_id: orderId, status })
    });
    const result = await res.json();
    if (result.success) {
        loadQueue();
        if (typeof loadDashboard === 'function') loadDashboard();
        if (typeof loadHistory === 'function') loadHistory();
    } else {
        alert(result.message || 'Failed to update status');
    }
}
