<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Yokoso Cafe POS System v1.0</title>
    <base href="<?php echo rtrim(dirname($_SERVER['PHP_SELF']), '/') . '/'; ?>">
    <link rel="stylesheet" href="assets/assets/css/style.css">
    <link href="https://cdn.jsdelivr.net/npm/remixicon@3.5.0/fonts/remixicon.css" rel="stylesheet">
</head>
<body>

  <div class="login-container" id="loginPage">
    <div class="login-card">
      <img src="assets/assets/img/logo.png" id="login-img" alt="Logo">
      <h2>Yokoso Cafe</h2>
      <p class="subtitle">Point of Sale System</p>
      <div class="input-group">
        <label>Username</label>
        <input type="text" id="username" placeholder="Enter username">
      </div>
      <div class="input-group">
        <label>Password</label>
        <input type="password" id="password" placeholder="Enter PIN">
      </div>
      <button class="login-btn" onclick="login()">Login Access</button>
      <p class="login-note">Authorized personnel only</p>
      <div class="forgot-password" onclick="showForgotPassword()">Forgot password?</div>
    </div>
  </div>

  <!-- Forgot Password Modal -->
  <div class="modal-overlay" id="forgotPasswordModal">
    <div class="modal">
      <div class="modal-header">
        <h2>Forgot Password</h2>
        <button class="modal-close" onclick="closeForgotPassword()"><i class="ri-close-line"></i></button>
      </div>
      <div id="forgotStep1">
        <p class="forgot-desc">Enter your username to receive a password reset token.</p>
        <div class="input-group">
          <label>Username</label>
          <input type="text" id="forgotUsername" placeholder="Enter username">
        </div>
        <button class="btn-primary btn-full" onclick="requestResetToken()">Get Reset Token</button>
      </div>
      <div id="forgotStep2" style="display:none">
        <p class="forgot-desc">Your reset token (copy this):</p>
        <div class="token-box" id="resetTokenDisplay"></div>
        <p class="forgot-desc">Use this token on the reset page. Or enter it below with your new password:</p>
        <div class="input-group">
          <label>Reset Token</label>
          <input type="text" id="resetToken" placeholder="Paste token here">
        </div>
        <div class="input-group">
          <label>New Password</label>
          <input type="password" id="newPassword" placeholder="Enter new password">
        </div>
        <button class="btn-primary btn-full" onclick="resetPassword()">Reset Password</button>
        <button class="btn-primary btn-outline btn-full" onclick="closeForgotPassword()">Cancel</button>
      </div>
    </div>
  </div>

  <div class="app-container" id="appContainer" style="display: none;">
    <aside class="sidebar">
      <div class="brand">
        <img src="assets/assets/img/logo.png" class="sidebar-logo" alt="Yokoso">
        <div>
          <h3>Yokoso Cafe</h3>
          <span class="version">POS System v1.0</span>
        </div>
      </div>
      <nav>
        <div class="nav-link active" onclick="showSection('dashboardSection')"><i class="ri-dashboard-line"></i> Dashboard</div>
        <div class="nav-link" onclick="showSection('posSection')"><i class="ri-cup-line"></i> New Order</div>
        <div class="nav-link" onclick="showSection('queueSection')"><i class="ri-list-check-2"></i> Order Queue</div>
        <div class="nav-link" onclick="showSection('historySection')"><i class="ri-folder-open-line"></i> Order History</div>
        <div class="nav-link" onclick="showSection('inventorySection')"><i class="ri-stack-line"></i> Inventory</div>
        <div class="nav-link" onclick="showSection('menuSection')"><i class="ri-menu-line"></i> Manage Menu</div>
      </nav>
      <div class="sidebar-footer">
        <div class="time-box">
          <div class="time-display" id="sidebarTime">--:--</div>
          <div class="date-display" id="sidebarDate">--</div>
        </div>
        <button class="logout-btn" onclick="logout()"><i class="ri-logout-box-r-line"></i> Logout</button>
      </div>
    </aside>

    <main class="main-content">
      <!-- Dashboard -->
      <section id="dashboardSection" class="content-section active">
        <div class="page-header">
          <div>
            <h1>Dashboard</h1>
            <p class="subtitle">Welcome back to Yokoso Cafe overview.</p>
          </div>
          <button class="btn-primary" onclick="showSection('posSection')">Create New Order <i class="ri-arrow-right-line"></i></button>
        </div>
        <div class="kpi-grid">
          <div class="kpi-card brown">
            <div class="kpi-content">
              <h4>Total Orders</h4>
              <span class="kpi-value" id="statTotalOrders">0</span>
              <small>Today's volume</small>
            </div>
            <div class="kpi-icon"><i class="ri-money-dollar-circle-line"></i></div>
          </div>
          <div class="kpi-card yellow">
            <div class="kpi-content">
              <h4>Pending</h4>
              <span class="kpi-value" id="statPending">0</span>
              <small>Needs action</small>
            </div>
            <div class="kpi-icon"><i class="ri-time-line"></i></div>
          </div>
          <div class="kpi-card green">
            <div class="kpi-content">
              <h4>Completed</h4>
              <span class="kpi-value" id="statCompleted">0</span>
              <small>Served successfully</small>
            </div>
            <div class="kpi-icon"><i class="ri-checkbox-circle-line"></i></div>
          </div>
        </div>
        <div class="recent-activity">
          <div class="section-header">
            <h3>Recent Activity</h3>
            <a href="#" onclick="showSection('historySection'); return false;">View All</a>
          </div>
          <table>
            <thead>
              <tr><th>ORDER ID</th><th>TIME</th><th>AMOUNT</th><th>STATUS</th><th>ACTION</th></tr>
            </thead>
            <tbody id="recentActivityBody"></tbody>
          </table>
        </div>
      </section>

      <!-- New Order -->
      <section id="posSection" class="content-section">
        <div class="pos-layout">
          <div class="menu-side">
            <div class="filter-bar">
              <button class="filter active" data-cat="all">All</button>
              <button class="filter" data-cat="Coffee"><i class="ri-cup-line"></i> Coffee</button>
              <button class="filter" data-cat="Non-Coffee"><i class="ri-cup-line"></i> Non-Coffee</button>
              <button class="filter" data-cat="Barista Drinks"><i class="ri-star-line"></i> Barista Drinks</button>
              <div class="search-wrap">
                <i class="ri-search-line"></i>
                <input type="text" id="searchMenu" placeholder="Search menu...">
              </div>
              <div class="sub-filters">
                <select id="availabilityFilter">
                  <option value="all">All</option>
                  <option value="available">Available</option>
                  <option value="unavailable">Unavailable</option>
                </select>
                <select id="tempFilter">
                  <option value="all">All</option>
                  <option value="hot">Hot</option>
                  <option value="iced">Iced</option>
                </select>
              </div>
            </div>
            <div id="menuGrid" class="menu-grid"></div>
          </div>
          <div class="cart-panel">
            <div class="cart-header">
              <i class="ri-shopping-cart-line"></i>
              <div>
                <h3>Current Order</h3>
                <span id="cartCount">0 items added</span>
              </div>
            </div>
            <div id="cartItems" class="cart-items"></div>
            <div class="cart-summary">
              <div class="payment-method-group">
                <label>Payment Method</label>
                <div class="payment-options">
                  <label class="payment-option"><input type="radio" name="payment_method" value="cash" checked> Cash</label>
                  <label class="payment-option"><input type="radio" name="payment_method" value="gcash"> GCash</label>
                  <label class="payment-option"><input type="radio" name="payment_method" value="card"> Card</label>
                </div>
              </div>
              <div class="row"><span>Subtotal</span><span id="subtotal">₱0.00</span></div>
              <div class="row"><span>Tax (8%)</span><span id="tax">₱0.00</span></div>
              <div class="row total-row"><span>Total</span><span id="total">₱0.00</span></div>
              <button class="btn-checkout" onclick="placeOrder()"><i class="ri-send-plane-line"></i> Place Order</button>
            </div>
          </div>
        </div>
      </section>

      <!-- Order Queue -->
      <section id="queueSection" class="content-section">
        <h1>Order Queue</h1>
        <p class="subtitle">Manage order status: Pending → Preparing → Ready → Completed</p>
        <div class="queue-grid" id="queueGrid">
          <div class="queue-column"><h4>Pending</h4><div id="queuePending" class="queue-list"></div></div>
          <div class="queue-column"><h4>Preparing</h4><div id="queuePreparing" class="queue-list"></div></div>
          <div class="queue-column"><h4>Ready</h4><div id="queueReady" class="queue-list"></div></div>
          <div class="queue-column"><h4>Completed</h4><div id="queueCompleted" class="queue-list"></div></div>
        </div>
      </section>

      <!-- Order History -->
      <section id="historySection" class="content-section">
        <h1>Order History</h1>
        <div id="historyList" class="history-grid"></div>
      </section>

      <!-- Order Detail Modal -->
      <div class="modal-overlay" id="orderDetailModal">
        <div class="modal receipt-modal">
          <div class="modal-header">
            <h2>Order Details</h2>
            <button class="modal-close" onclick="closeOrderDetail()"><i class="ri-close-line"></i></button>
          </div>
          <div id="orderDetailContent" class="receipt-content"></div>
          <div class="receipt-actions">
            <button class="btn-primary" onclick="downloadOrderReceipt()"><i class="ri-download-line"></i> Download Receipt</button>
            <button class="btn-primary btn-outline" onclick="closeOrderDetail()">Close</button>
          </div>
        </div>
      </div>

      <!-- Inventory Management -->
      <section id="inventorySection" class="content-section">
        <div class="page-header">
          <h1>Inventory Management</h1>
          <button class="btn-primary" onclick="openInventoryAddModal()"><i class="ri-add-line"></i> Add Item</button>
        </div>
        <div class="inventory-table-wrap">
          <table class="inventory-table">
            <thead><tr><th>Item</th><th>Category</th><th>Quantity</th><th>Status</th><th>Action</th></tr></thead>
            <tbody id="inventoryBody"></tbody>
          </table>
        </div>
      </section>

      <!-- Manage Menu -->
      <section id="menuSection" class="content-section">
        <div class="page-header">
          <h1>Menu Management</h1>
          <button class="btn-primary" onclick="openAddProductModal()"><i class="ri-add-line"></i> Add Product</button>
        </div>
        <div id="menuManageGrid" class="menu-grid"></div>
      </section>
    </main>
  </div>

  <!-- Receipt Modal -->
  <div class="modal-overlay" id="receiptModal">
    <div class="modal receipt-modal">
      <div class="modal-header">
        <h2>Order Receipt</h2>
        <button class="modal-close" onclick="closeReceipt()"><i class="ri-close-line"></i></button>
      </div>
      <div id="receiptContent" class="receipt-content"></div>
      <div class="receipt-actions">
        <button class="btn-primary" onclick="printReceipt()"><i class="ri-printer-line"></i> Print Receipt</button>
        <button class="btn-primary btn-outline" onclick="closeReceipt()">Close</button>
      </div>
    </div>
  </div>

  <!-- Restock Modal -->
  <div class="modal-overlay" id="restockModal">
    <div class="modal">
      <div class="modal-header">
        <h2>Restock Item</h2>
        <button class="modal-close" onclick="closeRestockModal()"><i class="ri-close-line"></i></button>
      </div>
      <form onsubmit="doRestock(event)">
        <input type="hidden" id="restockItemId">
        <div class="input-group">
          <label>Product</label>
          <input type="text" id="restockItemName" readonly disabled>
        </div>
        <div class="input-group">
          <label>Current Quantity</label>
          <input type="number" id="restockCurrentStock" readonly disabled>
        </div>
        <div class="input-group">
          <label>Quantity to Add</label>
          <input type="number" id="restockQuantity" min="1" value="10" required>
        </div>
        <button type="submit" class="btn-primary btn-full">Restock</button>
      </form>
    </div>
  </div>

  <!-- Create New Product Modal -->
  <div class="modal-overlay" id="addProductModal">
    <div class="modal">
      <div class="modal-header">
        <h2>Create New Product</h2>
        <button class="modal-close" onclick="closeAddProductModal()"><i class="ri-close-line"></i></button>
      </div>
      <form id="addProductForm" onsubmit="saveProduct(event)">
        <input type="hidden" id="productId">
        <div class="input-group">
          <label>Product Name</label>
          <input type="text" id="productName" placeholder="Cappuccino" required>
        </div>
        <div class="input-group">
          <label>Price (₱)</label>
          <input type="number" id="productPrice" placeholder="0" step="0.01" min="0" required>
        </div>
        <div class="input-group">
          <label>Category</label>
          <select id="productCategory">
            <option value="Coffee">Coffee</option>
            <option value="Non-Coffee">Non-Coffee</option>
            <option value="Barista Drinks">Barista Drinks</option>
          </select>
        </div>
        <div class="input-group">
          <label>Image URL (Optional)</label>
          <input type="text" id="productImageUrl" placeholder="assets/assets/img/image.png">

        </div>
        <div class="input-group">
          <label>Stock (Initial)</label>
          <input type="number" id="productStock" placeholder="10" min="0" value="10">
        </div>
        <div class="input-group">
          <label>Description (Optional)</label>
          <textarea id="productDescription" placeholder="Rich espresso with steamed milk..." rows="3"></textarea>
        </div>
        <button type="submit" class="btn-primary btn-full">Save Product</button>
      </form>
    </div>
  </div>

  <!-- Inventory Add/Edit Modal -->
  <div class="modal-overlay" id="inventoryModal">
    <div class="modal">
      <div class="modal-header">
        <h2 id="inventoryModalTitle">Add Inventory Item</h2>
        <button class="modal-close" onclick="closeInventoryAddModal()"><i class="ri-close-line"></i></button>
      </div>
      <form id="inventoryForm" onsubmit="saveInventoryItem(event)">
        <input type="hidden" id="inventoryItemId">
        <div class="input-group">
          <label>Item Name</label>
          <input type="text" id="inventoryName" required>
        </div>
        <div class="input-group">
          <label>Category</label>
          <input type="text" id="inventoryCategory" placeholder="Raw Material / Supply">
        </div>
        <div class="input-group">
          <label>Quantity</label>
          <input type="number" id="inventoryQuantity" min="0" value="0" required>
        </div>
        <div class="input-group">
          <label>Unit</label>
          <input type="text" id="inventoryUnit" placeholder="pcs, g, ml, etc." value="pcs">
        </div>
        <button type="submit" class="btn-primary btn-full">Save</button>
      </form>
    </div>
  </div>

  <script src="assets/assets/js/auth.js"></script>
  <script src="assets/assets/js/dashboard.js"></script>
  <script src="assets/assets/js/pos.js"></script>
  <script src="assets/assets/js/queue.js"></script>
  <script src="assets/assets/js/inventory.js"></script>
  <script src="assets/assets/js/menu.js"></script>
</body>
</html>
