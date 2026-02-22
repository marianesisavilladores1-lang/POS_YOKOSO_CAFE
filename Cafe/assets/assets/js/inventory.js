function invEscape(s) {
    if (!s) return '';
    return String(s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/'/g, '&#39;')
        .replace(/"/g, '&quot;');
}

// Load raw materials & supplies inventory (NOT drinks)
async function loadInventory() {
    try {
        const res = await fetch('api/get_inventory.php');
        const items = await res.json();
        const tbody = document.getElementById('inventoryBody');
        if (!tbody) return;

        tbody.innerHTML = (items || []).map(item => {
            const qty = parseFloat(item.quantity) || 0;
            const min = parseFloat(item.min_stock) || 0;
            
            let status = 'In Stock';
            let statusClass = 'stock-status-in';
            if (qty <= 0) { 
                status = 'Out of Stock'; 
                statusClass = 'stock-status-out'; 
            } else if (qty <= min) { 
                status = 'Low Stock'; 
                statusClass = 'stock-status-low'; 
            }

            // 'item_name' ang gamiton diri base sa imong DB screenshot
            const name = invEscape(item.item_name); 
            const unit = invEscape(item.unit || '');

            return `
                <tr>
                    <td><strong>${name}</strong></td>
                    <td>${invEscape(item.category || '')}</td>
                    <td>${qty} ${unit}</td>
                    <td><span class="${statusClass}">${status}</span></td>
                    <td>
                        <button class="btn-action" onclick="openRestockModal(${item.id}, '${name}', ${qty})">
                            <i class="ri-add-circle-line"></i> Restock
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    } catch (e) {
        console.error('loadInventory error:', e);
    }
}

function openRestockModalFromBtn(btn) {
    const id = btn.dataset.id;
    const name = btn.dataset.name;
    const currentQty = parseInt(btn.dataset.qty, 10) || 0;
    openRestockModal(id, name, currentQty);
}

function openRestockModal(id, name, currentQty) {
    document.getElementById('restockItemId').value = id;
    document.getElementById('restockItemName').value = name;
    document.getElementById('restockCurrentStock').value = currentQty;
    document.getElementById('restockQuantity').value = 10;
    document.getElementById('restockModal').classList.add('active');
}

function closeRestockModal() {
    document.getElementById('restockModal').classList.remove('active');
}

async function doRestock(e) {
    e.preventDefault();
    const id = document.getElementById('restockItemId').value;
    const qty = parseInt(document.getElementById('restockQuantity').value, 10);
    if (!id || qty < 1) return;

    const res = await fetch('api/restock_inventory.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ item_id: parseInt(id, 10), quantity: qty })
    });
    const result = await res.json();
    if (result.success) {
        closeRestockModal();
        loadInventory();
    } else {
        alert(result.message || 'Restock failed');
    }
}

function openInventoryAddModal() {
    document.getElementById('inventoryItemId').value = '';
    document.getElementById('inventoryName').value = '';
    document.getElementById('inventoryCategory').value = '';
    document.getElementById('inventoryQuantity').value = 0;
    document.getElementById('inventoryUnit').value = 'pcs';
    document.getElementById('inventoryModalTitle').textContent = 'Add Inventory Item';
    document.getElementById('inventoryModal').classList.add('active');
}

function closeInventoryAddModal() {
    document.getElementById('inventoryModal').classList.remove('active');
}

async function saveInventoryItem(e) {
    e.preventDefault();
    const id = document.getElementById('inventoryItemId').value;
    const payload = {
        id: id ? parseInt(id, 10) : 0,
        name: document.getElementById('inventoryName').value,
        category: document.getElementById('inventoryCategory').value,
        quantity: parseInt(document.getElementById('inventoryQuantity').value, 10) || 0,
        unit: document.getElementById('inventoryUnit').value || 'pcs'
    };

    const res = await fetch('api/save_inventory_item.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    const result = await res.json();
    if (result.success) {
        closeInventoryAddModal();
        loadInventory();
    } else {
        alert(result.message || 'Failed to save inventory item');
    }
}
// Sulod sa imong loadInventory() function
tbody.innerHTML = (items || []).map(item => {
    const currentStock = parseFloat(item.quantity);
    const minStock = parseFloat(item.min_stock);
    
    // Status Logic
    let status = 'In Stock';
    let statusClass = 'stock-status-in';
    
    if (currentStock <= 0) {
        status = 'Out of Stock';
        statusClass = 'stock-status-out';
    } else if (currentStock <= minStock) {
        status = 'Low Stock';
        statusClass = 'stock-status-low';
    }

    return `
        <tr>
            <td><strong>${item.item_name}</strong></td>
            <td>${item.category}</td>
            <td>${currentStock} ${item.unit}</td>
            <td><span class="${statusClass}">${status}</span></td>
            <td>
                <button class="btn-action" onclick="openRestockModal(${item.id})">
                    Restock
                </button>
            </td>
        </tr>`;
}).join('');
