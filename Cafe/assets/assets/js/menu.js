let menuManageItems = [];

function openAddProductModal() {
    document.getElementById('productId').value = '';
    document.getElementById('addProductModal').classList.add('active');
    document.getElementById('addProductForm').reset();
}

function closeAddProductModal() {
    document.getElementById('addProductModal').classList.remove('active');
}

async function loadMenuManage() {
    const response = await fetch('api/get_menu.php');
    const items = await response.json();
    menuManageItems = items || [];
    const grid = document.getElementById('menuManageGrid');
    if (!grid) return;
    grid.innerHTML = menuManageItems.map(item => `
        <div class="menu-card">
            <span class="price-tag">₱${parseFloat(item.price).toFixed(2)}</span>
            ${item.image_url ? `<img src="${item.image_url}" alt="${item.name}" onerror="this.onerror=null;this.src='assets/assets/img/logo.png';this.parentNode.classList.add('img-fallback')">` : '<div class="img-placeholder">No Image</div>'}
            <div class="card-body">
                <h4>${item.name}</h4>
                <div class="category">${(item.category || '').toUpperCase()}</div>
                <div class="description">${item.description || ''}</div>
                <div class="menu-actions">
                    <button class="btn-action" onclick="editProduct(${item.id})">Edit</button>
                    <button class="btn-action" onclick="deleteProduct(${item.id})">Delete</button>
                </div>
            </div>
        </div>
    `).join('');
}

async function saveProduct(e) {
    e.preventDefault();
    const id = document.getElementById('productId').value;
    const data = {
        id: id ? parseInt(id, 10) : 0,
        name: document.getElementById('productName').value,
        price: parseFloat(document.getElementById('productPrice').value) || 0,
        category: document.getElementById('productCategory').value,
        image_url: document.getElementById('productImageUrl').value || '',
        description: document.getElementById('productDescription').value || '',
        stock: parseInt(document.getElementById('productStock').value, 10) || 10
    };
    const url = data.id ? 'api/update_product.php' : 'api/add_product.php';
    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    const result = await response.json();
    if (result.success) {
        closeAddProductModal();
        loadMenuManage();
        if (typeof loadMenu === 'function') loadMenu();
    } else {
        alert(result.message || 'Failed to save product');
    }
}

function editProduct(id) {
    const item = menuManageItems.find(i => i.id == id);
    if (!item) return;
    document.getElementById('productId').value = item.id;
    document.getElementById('productName').value = item.name || '';
    document.getElementById('productPrice').value = item.price || 0;
    document.getElementById('productCategory').value = item.category || 'Coffee';
    document.getElementById('productImageUrl').value = item.image_url || '';
    document.getElementById('productStock').value = item.stock || 10;
    document.getElementById('productDescription').value = item.description || '';
    document.getElementById('addProductModal').classList.add('active');
}

async function deleteProduct(id) {
    if (!confirm('Delete this product?')) return;
    const res = await fetch('api/delete_product.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
    });
    const result = await res.json();
    if (result.success) {
        loadMenuManage();
        if (typeof loadMenu === 'function') loadMenu();
    } else {
        alert(result.message || 'Failed to delete product');
    }
}
