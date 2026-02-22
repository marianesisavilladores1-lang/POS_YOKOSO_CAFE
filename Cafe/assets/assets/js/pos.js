let cart = [];
let menuItems = [];
let currentCategory = 'all';
let searchQuery = '';
let availabilityFilter = 'all'; // all | available | unavailable
let tempFilter = 'all'; // all | hot | iced

async function loadMenu() {
    const response = await fetch('api/get_menu.php');
    menuItems = await response.json();
    renderMenu(menuItems);
    setupFilters();
}

function setupFilters() {
    document.querySelectorAll('.filter').forEach(btn => {
        btn.onclick = () => {
            document.querySelectorAll('.filter').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCategory = btn.dataset.cat;
            filterAndRender();
        };
    });
    const searchEl = document.getElementById('searchMenu');
    if (searchEl) {
        searchEl.oninput = () => {
            searchQuery = searchEl.value.toLowerCase();
            filterAndRender();
        };
    }

    const availEl = document.getElementById('availabilityFilter');
    if (availEl) {
        availEl.onchange = () => {
            availabilityFilter = availEl.value;
            filterAndRender();
        };
    }

    const tempEl = document.getElementById('tempFilter');
    if (tempEl) {
        tempEl.onchange = () => {
            tempFilter = tempEl.value;
            filterAndRender();
        };
    }
}

function filterAndRender() {
    let filtered = menuItems;
    if (currentCategory !== 'all') {
        filtered = filtered.filter(item => (item.category || '').toLowerCase() === currentCategory.toLowerCase());
    }
    if (searchQuery) {
        filtered = filtered.filter(item =>
            (item.name || '').toLowerCase().includes(searchQuery) ||
            (item.description || '').toLowerCase().includes(searchQuery) ||
            (item.category || '').toLowerCase().includes(searchQuery)
        );
    }

    // availability filter (based on stock)
    if (availabilityFilter !== 'all') {
        filtered = filtered.filter(item => {
            const stock = parseInt(item.stock, 10) || 0;
            const available = stock > 0;
            return availabilityFilter === 'available' ? available : !available;
        });
    }

    // temperature filter (Hot / Iced inferred from name)
    if (tempFilter !== 'all') {
        filtered = filtered.filter(item => {
            const name = (item.name || '').toLowerCase();
            const isHot = name.includes('(hot)') || name.includes(' hot ');
            const isIced = name.includes('(iced)') || name.includes(' iced ');
            if (tempFilter === 'hot') return isHot;
            if (tempFilter === 'iced') return isIced;
            return true;
        });
    }
    renderMenu(filtered);
}

function renderMenu(items) {
    const grid = document.getElementById('menuGrid');
    if (!grid) return;
    grid.innerHTML = items.map(item => {
        const stock = parseInt(item.stock, 10) || 0;
        const available = stock > 0;
        const cls = available ? 'menu-card' : 'menu-card out-of-stock';
        const onClick = available ? `addToCart(${item.id}, '${escapeHtml(item.name)}', ${parseFloat(item.price)}, '${escapeHtml(item.image_url || '')}')` : '';
        return `
        <div class="${cls}" ${onClick ? `onclick="${onClick}"` : ''}>
            <span class="price-tag">₱${parseFloat(item.price).toFixed(2)}</span>
            ${available ? '' : '<span class="out-of-stock-badge">Out of Stock</span>'}
            ${item.image_url ? `<img src="${escapeHtml(item.image_url)}" alt="${escapeHtml(item.name)}" onerror="this.onerror=null;this.src='assets/assets/img/logo.png';this.parentNode.classList.add('img-fallback')">` : '<div class="img-placeholder">No Image</div>'}
            <div class="card-body">
                <h4>${escapeHtml(item.name)}</h4>
                <div class="category">${escapeHtml((item.category || '').toUpperCase())}</div>
                <div class="stock-status ${available ? 'in-stock' : 'out-stock'}">${available ? 'In Stock' : 'Out of Stock'}</div>
                <div class="description">${escapeHtml(item.description || '')}</div>
            </div>
        </div>
    `}).join('');
}

function escapeHtml(s) {
    if (!s) return '';
    const div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML.replace(/'/g, "\\'");
}

function addToCart(id, name, price, imageUrl) {
    const existing = cart.find(c => c.id === id);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ id, name, price, quantity: 1, image_url: imageUrl });
    }
    updateCartUI();
}

function removeFromCart(id) {
    cart = cart.filter(c => c.id !== id);
    updateCartUI();
}

function updateQty(id, delta) {
    const item = cart.find(c => c.id === id);
    if (!item) return;
    item.quantity += delta;
    if (item.quantity <= 0) removeFromCart(id);
    else updateCartUI();
}

function updateCartUI() {
    const list = document.getElementById('cartItems');
    const cartCount = document.getElementById('cartCount');
    const subtotalEl = document.getElementById('subtotal');
    const taxEl = document.getElementById('tax');
    const totalEl = document.getElementById('total');

    const itemCount = cart.reduce((s, c) => s + c.quantity, 0);
    if (cartCount) cartCount.textContent = `${itemCount} item${itemCount !== 1 ? 's' : ''} added`;

    let subtotal = 0;
    if (cart.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <i class="ri-shopping-cart-line"></i>
                Cart is empty
            </div>
        `;
    } else {
        list.innerHTML = cart.map(item => {
            const lineTotal = parseFloat(item.price) * item.quantity;
            subtotal += lineTotal;
            const imgContent = item.image_url ? `<img src="${item.image_url}" style="width:100%;height:100%;object-fit:cover;border-radius:10px" alt="">` : 'IMG';
            return `
                <div class="cart-item">
                    <div class="cart-item-img">${imgContent}</div>
                    <div class="cart-item-info">
                        <h4>${escapeHtml(item.name)}</h4>
                        <span class="price">₱${parseFloat(item.price).toFixed(2)}</span>
                    </div>
                    <div class="qty-controls">
                        <button type="button" onclick="updateQty(${item.id}, -1)">−</button>
                        <span>${item.quantity}</span>
                        <button type="button" onclick="updateQty(${item.id}, 1)">+</button>
                    </div>
                    <button type="button" class="cart-item-remove" onclick="removeFromCart(${item.id})" title="Remove"><i class="ri-delete-bin-line"></i></button>
                </div>
            `;
        }).join('');
    }

    const taxRate = 0.08;
    const tax = subtotal * taxRate;
    const total = subtotal + tax;

    if (subtotalEl) subtotalEl.textContent = '₱' + subtotal.toFixed(2);
    if (taxEl) taxEl.textContent = '₱' + tax.toFixed(2);
    if (totalEl) totalEl.textContent = '₱' + total.toFixed(2);
}

function getPaymentMethod() {
    const sel = document.querySelector('input[name="payment_method"]:checked');
    return sel ? sel.value : 'cash';
}

function closeReceipt() {
    document.getElementById('receiptModal').classList.remove('active');
}

function printReceipt() {
    const content = document.getElementById('receiptContent');
    if (!content) return;
    const printWin = window.open('', '_blank');
    printWin.document.write('<html><head><title>Receipt - Yokoso Cafe</title><style>body{font-family:monospace;padding:20px;max-width:300px;margin:0 auto}table{width:100%;border-collapse:collapse}th,td{padding:6px 0;border-bottom:1px solid #eee}th{text-align:left}.total{font-weight:bold;font-size:1.2em}.center{text-align:center}h2{margin:0 0 10px}</style></head><body>' + content.innerHTML + '</body></html>');
    printWin.document.close();
    printWin.focus();
    printWin.print();
    printWin.close();
}

function showReceipt(data) {
    const items = data.items || cart;
    const created = data.created_at ? new Date(data.created_at) : new Date();
    const paymentMethod = (data.payment_method || getPaymentMethod()).charAt(0).toUpperCase() + (data.payment_method || getPaymentMethod()).slice(1);
    document.getElementById('receiptContent').innerHTML = `
        <div class="receipt-body">
            <h3>Yokoso Cafe</h3>
            <p class="receipt-sub">Order #${String(data.order_id).padStart(4, '0')}</p>
            <p class="receipt-date">${created.toLocaleString()}</p>
            <hr>
            <table class="receipt-table">
                <thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead>
                <tbody>
                    ${(items || []).map(i => `
                        <tr><td>${escapeHtml(i.name)}</td><td>${i.quantity}</td><td>₱${parseFloat(i.price).toFixed(2)}</td><td>₱${(parseFloat(i.price) * (i.quantity || 1)).toFixed(2)}</td></tr>
                    `).join('')}
                </tbody>
            </table>
            <hr>
                <div class="receipt-totals">
                <div class="row"><span>Subtotal</span><span>₱${parseFloat(data.subtotal || 0).toFixed(2)}</span></div>
                <div class="row"><span>Tax (8%)</span><span>₱${parseFloat(data.tax || 0).toFixed(2)}</span></div>
                <div class="row total"><span>Total</span><span>₱${parseFloat(data.total || 0).toFixed(2)}</span></div>
                <div class="row"><span>Payment</span><span>${paymentMethod}</span></div>
            </div>
            <p class="receipt-thanks">Thank you for your order!</p>
        </div>
    `;
    document.getElementById('receiptModal').classList.add('active');
}

async function placeOrder() {
    if (cart.length === 0) {
        alert('Cart is empty');
        return;
    }
    const paymentMethod = getPaymentMethod();
    const items = cart.map(c => ({ id: c.id, name: c.name, price: parseFloat(c.price), quantity: c.quantity }));
    const response = await fetch('api/place_order.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items, payment_method: paymentMethod })
    });
    const result = await response.json();
    if (result.success) {
        showReceipt(result);
        cart = [];
        updateCartUI();
        if (typeof loadDashboard === 'function') loadDashboard();
    } else {
        alert('Error: ' + (result.message || 'Failed to place order'));
    }
}

function showSection(id) {
    document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    const section = document.getElementById(id);
    if (section) section.classList.add('active');
    const navIndex = { dashboardSection: 0, posSection: 1, queueSection: 2, historySection: 3, inventorySection: 4, menuSection: 5 };
    const idx = navIndex[id];
    const navLinks = document.querySelectorAll('.nav-link');
    if (navLinks[idx] !== undefined) navLinks[idx].classList.add('active');

    if (id === 'posSection') loadMenu();
    if (id === 'queueSection' && typeof loadQueue === 'function') loadQueue();
    if (id === 'historySection' && typeof loadHistory === 'function') loadHistory();
    if (id === 'inventorySection' && typeof loadInventory === 'function') loadInventory();
    if (id === 'dashboardSection' && typeof loadDashboard === 'function') loadDashboard();
    if (id === 'menuSection' && typeof loadMenuManage === 'function') loadMenuManage();
}

// Start
if (document.getElementById('menuGrid')) loadMenu();
